-- Demo/ops: jadikan akun QA sebagai partner pemilik Studio Senja.
-- Jalankan: node scripts/sql.mjs scripts/grant-partner.sql
update public.profiles p
set role = 'partner'
from auth.users u
where u.id = p.id and u.email = 'qa.studioin@gmail.com';

update public.studios s
set owner_id = u.id
from auth.users u
where u.email = 'qa.studioin@gmail.com' and s.slug = 'studio-senja';

select p.role, s.slug, s.owner_id is not null as has_owner
from public.profiles p
join public.studios s on s.owner_id = p.id
join auth.users u on u.id = p.id
where u.email = 'qa.studioin@gmail.com';
