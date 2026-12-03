CREATE OR REPLACE FUNCTION bd_internal.fair_die(sides integer)
 RETURNS integer
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare b bytea; v bigint; lim bigint;
begin
 if sides is null or sides<2 or sides>1000000 then raise exception 'BD: dado inválido' using errcode='22023'; end if;
 lim:=4294967296::bigint-(4294967296::bigint%sides);
 loop
 b:=extensions.gen_random_bytes(4);
 v:=get_byte(b,0)::bigint*16777216+get_byte(b,1)::bigint*65536+get_byte(b,2)::bigint*256+get_byte(b,3);
 if v<lim then return (v%sides)::integer+1; end if;
 end loop;
end $function$
;
revoke all on function bd_internal.fair_die(integer) from public,anon,authenticated;
do $patch$
declare target text; old text; updated text; marker text; sides integer;
begin
 for target,marker,sides in select * from (values
 ('combat_command','1+floor(random()*20)::int',20),
 ('apply_transform_action','1+floor(random()*20)::integer',20),
 ('apply_spell_cast','1+floor(random()*3)::integer',3)) as t(n,m,s)
 loop
 select pg_get_functiondef(('bd_internal.'||target||'()')::regprocedure) into old;
 if strpos(old,'bd_internal.fair_die(')>0 then continue;end if;
 if strpos(old,marker)=0 then raise exception 'Unexpected source: %',target;end if;
 updated:=replace(old,marker,'bd_internal.fair_die('||sides||')');
 execute updated;
 end loop;
end $patch$;
