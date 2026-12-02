-- Structural smoke check after applying migration. Run as an admin.
-- This is NOT an end-to-end authorization test.
do $$
declare t text;
begin
 foreach t in array array['bd_master','bd_tables','bd_members','bd_sheets','bd_rewards','bd_reward_reads','bd_matrix_skills','bd_matrix_choices'] loop
  if not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname=t and c.relrowsecurity) then
   raise exception 'RLS missing: %',t;
  end if;
  if has_table_privilege('anon','public.'||t,'SELECT') or has_any_column_privilege('anon','public.'||t,'INSERT') then
   raise exception 'Unexpected anon privilege: %',t;
  end if;
 end loop;
 if has_any_column_privilege('authenticated','public.bd_master','INSERT') or has_any_column_privilege('authenticated','public.bd_master','UPDATE') then raise exception 'Master role writable'; end if;
 if has_any_column_privilege('authenticated','public.bd_rewards','UPDATE') or has_table_privilege('authenticated','public.bd_rewards','DELETE') then raise exception 'Reward ledger mutable'; end if;
 if has_any_column_privilege('authenticated','public.bd_matrix_choices','UPDATE') or has_table_privilege('authenticated','public.bd_matrix_choices','DELETE') then raise exception 'Choice mutable'; end if;
 if (select count(*) from public.bd_matrix_skills)<>15 then raise exception 'Wrong skill count'; end if;
 if (select count(*) from public.bd_tables)<>3 then raise exception 'Wrong table count'; end if;
end $$;
