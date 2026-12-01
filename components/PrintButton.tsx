"use client";

/** Sets the PDF filename (browsers use document.title) and opens the dialog. */
export default function PrintButton({ label, title }: { label: string; title: string }) {
  return (
    <button
      type="button"
      className="rshell__button"
      onClick={() => {
        const previous = document.title;
        document.title = title;
        window.addEventListener(
          "afterprint",
          () => {
            document.title = previous;
          },
          { once: true },
        );
        window.print();
      }}
    >
      {label}
    </button>
  );
}
