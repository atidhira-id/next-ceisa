import { DraftLoader } from "@/app/components/dokumen-pabean/[id]/draftLoader";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function DocumentPage({ params }: Props) {
  const { id } = await params;

  return <DraftLoader id={id} />;
}
