export default function Field({ label, id, ...inputProps }) {
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input id={id} required {...inputProps} />
    </>
  );
}
