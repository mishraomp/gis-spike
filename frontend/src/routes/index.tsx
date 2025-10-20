import { createFileRoute } from '@tanstack/react-router';
import { MapView } from '../pages/MapView';

/**
 * Home/Index route
 * Displays interactive map of protected areas (US2)
 */
export const Route = createFileRoute('/')({
  component: MapView,
});
