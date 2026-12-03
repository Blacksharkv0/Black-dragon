CREATE OR REPLACE FUNCTION bd_internal.evaluate_dice(expression text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare expr text; part text; term text; m text[]; sgn int; qty int; sides int; keep_count int; how text; i int; rolled int[]; kept int[]; subtotal bigint; modifier bigint:=0; total bigint:=0; dice_count int:=0; terms int:=0; groups jsonb:='[]'::jsonb;
begin
 if expression is null or length(expression)>200 then raise exception 'BD: expressão inválida' using errcode='22023'; end if;
 expr:=lower(regexp_replace(expression,'[[:space:]]','','g'));
 if expr !~ '^[+-]?([0-9]{0,3}d[0-9]{1,3}((kh|kl)[0-9]{1,3})?|[0-9]{1,7})([+-]([0-9]{0,3}d[0-9]{1,3}((kh|kl)[0-9]{1,3})?|[0-9]{1,7}))*$' then raise exception 'BD: use NdS, kh/kl, + ou -' using errcode='22023'; end if;
 for part in select (x)[1] from regexp_matches(expr,'([+-]?[^+-]+)','g') as x loop
  terms:=terms+1;if terms>20 then raise exception 'BD: máximo de 20 termos' using errcode='22023';end if;
  sgn:=case when left(part,1)='-' then -1 else 1 end;
  term:=regexp_replace(part,'^[+-]','');
  m:=regexp_match(term,'^([0-9]{0,3})d([0-9]{1,3})(?:(kh|kl)([0-9]{1,3}))?$');
  if m is null then
   if term::bigint>1000000 then raise exception 'BD: modificador máximo 1000000' using errcode='22023';end if;
   modifier:=modifier+sgn*term::bigint;continue;
  end if;
  qty:=coalesce(nullif(m[1],'')::int,1);sides:=m[2]::int;how:=m[3];keep_count:=coalesce(m[4]::int,qty);
  dice_count:=dice_count+qty;
  if qty<1 or dice_count>100 or sides<2 or sides>100 or keep_count<1 or keep_count>qty then raise exception 'BD: até 100 dados, D2 a D100, seleção válida' using errcode='22023';end if;
  rolled:='{}'::int[];
  for i in 1..qty loop rolled:=array_append(rolled,bd_internal.fair_die(sides));end loop;
  select array_agg(idx::int-1 order by idx),coalesce(sum(value),0) into kept,subtotal from
   (select value,idx from unnest(rolled) with ordinality as z(value,idx) order by case when how='kh' then value end desc,case when how='kl' then value end asc,idx limit keep_count) chosen;
  groups:=groups||jsonb_build_array(jsonb_build_object('sides',sides,'rolls',to_jsonb(rolled),'kept',to_jsonb(kept),'sign',sgn,'keep',how,'sum',sgn*subtotal));
  total:=total+sgn*subtotal;
 end loop;
 if dice_count=0 then raise exception 'BD: inclua pelo menos um dado' using errcode='22023';end if;
 return jsonb_build_object('expression',expr,'groups',groups,'modifier',modifier,'total',total+modifier);
end $function$
;
revoke all on function bd_internal.evaluate_dice(text) from public,anon,authenticated;
create table if not exists public.bd_dice_receipts(
 id uuid primary key, actor uuid not null default auth.uid(),
 member_id uuid references public.bd_members(id) on delete restrict,
 expression text not null check(length(expression) between 1 and 200),
 result jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
alter table public.bd_dice_receipts enable row level security;
revoke all on public.bd_dice_receipts from public,anon,authenticated;
grant select on public.bd_dice_receipts to authenticated;
grant insert(id,member_id,expression) on public.bd_dice_receipts to authenticated;
drop policy if exists bd_dice_receipts_read on public.bd_dice_receipts;
create policy bd_dice_receipts_read on public.bd_dice_receipts for select to authenticated using (actor=(select auth.uid()) or exists(select 1 from public.bd_master where user_id=(select auth.uid())));
drop policy if exists bd_dice_receipts_insert on public.bd_dice_receipts;
create policy bd_dice_receipts_insert on public.bd_dice_receipts for insert to authenticated with check (actor=(select auth.uid()) and ((member_id is null and exists(select 1 from public.bd_master where user_id=(select auth.uid()))) or exists(select 1 from public.bd_members m where m.id=member_id and m.user_id=(select auth.uid()))));
create index if not exists bd_dice_receipts_actor_created on public.bd_dice_receipts(actor,created_at desc);
create index if not exists bd_dice_receipts_member_created on public.bd_dice_receipts(member_id,created_at desc);
CREATE OR REPLACE FUNCTION bd_internal.create_dice_receipt()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if auth.uid() is null or new.actor is distinct from auth.uid() or not ((new.member_id is null and exists(select 1 from public.bd_master where user_id=auth.uid())) or exists(select 1 from public.bd_members where id=new.member_id and user_id=auth.uid())) then raise exception 'BD: acesso negado' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended('bd-dice:'||new.actor::text,0));
 if (select count(*) from public.bd_dice_receipts where actor=new.actor and created_at>now()-interval '10 seconds')>=20 then raise exception 'BD: aguarde antes de novas rolagens' using errcode='23514';end if;
 new.result:=bd_internal.evaluate_dice(new.expression);
 new.expression:=new.result->>'expression';
 new.created_at:=now();return new;
end $function$
;
revoke all on function bd_internal.create_dice_receipt() from public,anon,authenticated;
drop trigger if exists bd_dice_receipt_generate on public.bd_dice_receipts;
create trigger bd_dice_receipt_generate before insert on public.bd_dice_receipts for each row execute function bd_internal.create_dice_receipt();
