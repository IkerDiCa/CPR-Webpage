import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { getSessionUser } from '../lib/auth';

export async function getServerSideProps({ req }) {
  const user = getSessionUser(req);
  if (user) return { redirect: { destination: '/wiki', permanent: false } };
  return { redirect: { destination: '/login', permanent: false } };
}

export default function Home() {
  return null;
}
