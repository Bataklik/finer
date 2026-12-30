-- Sluit de tabel "Transaction" af: alleen jouw account kan lezen en wijzigen.
-- Uitvoeren in Supabase > SQL Editor, nadat je onder Authentication > Users
-- precies één gebruiker hebt gemaakt. Zijn er nul of meer gebruikers, dan
-- stopt het script met een fout en verandert er niets. Opnieuw uitvoeren mag.
do $$
declare
    eigenaar uuid;
    regel record;
begin
    select id into strict eigenaar from auth.users;

    -- Oude regels kunnen de tabel openhouden, dus die gaan eerst weg.
    for regel in
        select policyname from pg_policies
        where schemaname = 'public' and tablename = 'Transaction'
    loop
        execute format('drop policy %I on public."Transaction"', regel.policyname);
    end loop;

    alter table public."Transaction" enable row level security;

    execute format(
        'create policy "Alleen de eigenaar" on public."Transaction"
         for all to authenticated
         using ((select auth.uid()) = %L::uuid)
         with check ((select auth.uid()) = %L::uuid)',
        eigenaar, eigenaar
    );
end $$;

-- Controle: bij elke tabel hoort "beveiligd" op true te staan.
select tablename as tabel, rowsecurity as beveiligd
from pg_tables
where schemaname = 'public'
order by tablename;
