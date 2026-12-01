import App from "@/components/App";
import Document from "@/components/Document";

export default function Page() {
  return <App printable={<Document />} />;
}
