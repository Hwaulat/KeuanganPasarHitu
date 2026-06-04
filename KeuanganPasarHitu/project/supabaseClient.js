// Simple Supabase REST helper — fill `SUPABASE_URL` and `SUPABASE_ANON_KEY` below
(function () {
  const SUPABASE_URL = "https://strhpyyzulggxykmrzic.supabase.co"; // your Supabase project URL
  const SUPABASE_ANON_KEY = "sb_publishable_PQEk981mxxfGclONqRmv5Q_bPxldH83"; // anon/public API key
  const TABLE = 'transaksi';

  function headers() {
    return {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': 'Bearer ' + SUPABASE_ANON_KEY,
    };
  }

  async function fetchTransactions() {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return [];
    const url = `${SUPABASE_URL}/rest/v1/${TABLE}?select=*&order=tanggal.desc`;
    const res = await fetch(url, { headers: headers() });
    if (!res.ok) throw new Error('Failed to fetch transactions: ' + res.status);
    const data = await res.json();
    return data.map(r => ({ ...r, tanggal: r.tanggal ? new Date(r.tanggal) : new Date() }));
  }

  async function insertTransaction(tx) {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
    const url = `${SUPABASE_URL}/rest/v1/${TABLE}`;
    const res = await fetch(url, { method: 'POST', headers: { ...headers(), 'Prefer': 'return=representation' }, body: JSON.stringify(tx) });
    if (!res.ok) {
      console.error('Supabase insert failed', await res.text());
      return null;
    }
    const rows = await res.json();
    if (rows && rows.length) {
      const r = rows[0]; r.tanggal = r.tanggal ? new Date(r.tanggal) : new Date(); return r;
    }
    return null;
  }

  window.supabaseClient = { fetchTransactions, insertTransaction };
})();
