import { useUi } from '../../../store/uiStore';
import type { Trip } from '../../../types';
import { BackupCard } from './BackupCard';
import { CoverCard } from './CoverCard';
import { TripForm } from './TripForm';

export function SettingsTab({ trip: t }: { trip: Trip }) {
  const openSheet = useUi((s) => s.openSheet);
  return (
    <>
      <CoverCard trip={t} />
      <div className="sum stitched setform">
        <TripForm trip={t} />
      </div>
      <BackupCard trip={t} onDelete={() => openSheet({ kind: 'del-trip', tripId: t.id })} />
    </>
  );
}
