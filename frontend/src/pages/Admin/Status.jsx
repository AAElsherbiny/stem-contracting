export default function Status({ busy, status }) {
  return (
    <p role={status?.error ? "alert" : "status"} className={`mt-3 text-[15px] leading-[26px] font-bold ${status?.error ? "text-red-700" : "text-gold-700"}`}>
      {busy ? "Saving…" : status?.text}
    </p>
  );
}
