-- Applied to existing combat function; retain official results without rerolling.
do $patch$
declare original text; updated text; marker text:=$m$  select jsonb_agg(a->>'id' order by (a->>'score')::numeric desc,(a->>'die')::int desc,a->>'id') into ord from jsonb_array_elements(ord) a;$m$;
ending text:=$m$new.result:=jsonb_build_object('revision',r.revision+1,'ok',true);return new;$m$;
begin
 select pg_get_functiondef('bd_internal.combat_command()'::regprocedure) into original;
 if strpos(original,'initiative_rolls')>0 then return;end if;
 if strpos(original,marker)=0 or strpos(original,ending)=0 then raise exception 'Unexpected combat function; refusing to replace';end if;
 updated:=replace(original,marker,$m$  select jsonb_agg(jsonb_build_object('id',a->>'id','die',(a->>'die')::int,'score',a->>'score') order by (a->>'score')::numeric desc,(a->>'die')::int desc,a->>'id') into roll from jsonb_array_elements(ord) a;
$m$||marker);
 updated:=replace(updated,ending,$m$new.result:=jsonb_build_object('revision',r.revision+1,'ok',true) || case when new.action='initiative' and gm then jsonb_build_object('initiative_rolls',coalesce(roll,'[]'::jsonb)) else '{}'::jsonb end;return new;$m$);
 execute updated;
end $patch$;
