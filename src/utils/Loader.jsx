import LoaderW from "@/assets/loaderW.svg";

export default function Loader({ className }) {
  return (
    <img
      draggable={false}
      src={LoaderW}
      alt="Loading..."
      className={className}
    />
  );
}
