import { useMemo } from 'react';
import { useTheme } from '@mui/material/styles';
import { useData } from '../context/DataContext';
import { categorySlots } from '../utils/stats';

/** Returns colorOf(category). A category keeps its colour on every screen. */
export default function useCategoryColor() {
  const { actions } = useData();
  const { chart } = useTheme().palette;
  return useMemo(() => {
    const slots = categorySlots(actions);
    return (category) => chart.categories[slots.get(category)] || chart.other;
  }, [actions, chart]);
}
