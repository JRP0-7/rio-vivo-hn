import MapView from "@/components/MapView";
import { listReports } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function MapPage() {
  const reports = await listReports();
  return (
    <>
      <h1>Mapa de calor</h1>
      <MapView reports={reports} />
    </>
  );
}
