import type { Metadata } from "next";
import PrintButton from "@/components/PrintButton";
import ResumeDocument from "@/components/ResumeDocument";

export const metadata: Metadata = {
  title: "RJ Farrales - NCAS Student Challenge Resume",
};

export default function ResumePage() {
  return (
    <>
      <h1 className="sr-only">Resume — Roland (RJ) Farrales</h1>
      <div className="rshell">
        <p className="rshell__note">
          One page · Letter · print to PDF to keep the layout. Filename:{" "}
          <b>RJ Farrales - NCAS Student Challenge Resume.pdf</b>
        </p>
        <PrintButton label="Print / Save as PDF" title="RJ Farrales - NCAS Student Challenge Resume" />
      </div>
      <ResumeDocument />
    </>
  );
}
