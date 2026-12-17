# migration 
if (
  read -rs 'DATABASE_URL?Tempel DATABASE_URL direct BARU: '
  printf '\n'
  export DATABASE_URL
  npx prisma migrate deploy &&
  npx prisma migrate status &&
  npx prisma generate
  npm run db:seed
); then
  npx vercel --prod
fi