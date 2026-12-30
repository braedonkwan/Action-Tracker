import React from 'react';
import { Box } from '@mui/material';
import { alpha, darken, useTheme } from '@mui/material/styles';
import AutoStories from '@mui/icons-material/AutoStoriesRounded';
import Bedtime from '@mui/icons-material/BedtimeRounded';
import Brush from '@mui/icons-material/BrushRounded';
import Check from '@mui/icons-material/CheckRounded';
import CleanHands from '@mui/icons-material/CleanHandsRounded';
import CleaningServices from '@mui/icons-material/CleaningServicesRounded';
import Code from '@mui/icons-material/CodeRounded';
import DirectionsBike from '@mui/icons-material/DirectionsBikeRounded';
import DirectionsRun from '@mui/icons-material/DirectionsRunRounded';
import DirectionsWalk from '@mui/icons-material/DirectionsWalkRounded';
import Edit from '@mui/icons-material/EditRounded';
import Favorite from '@mui/icons-material/FavoriteRounded';
import FitnessCenter from '@mui/icons-material/FitnessCenterRounded';
import Groups from '@mui/icons-material/GroupsRounded';
import Icecream from '@mui/icons-material/IcecreamRounded';
import LocalBar from '@mui/icons-material/LocalBarRounded';
import LocalCafe from '@mui/icons-material/LocalCafeRounded';
import Medication from '@mui/icons-material/MedicationRounded';
import MusicNote from '@mui/icons-material/MusicNoteRounded';
import Pets from '@mui/icons-material/PetsRounded';
import PhoneIphone from '@mui/icons-material/PhoneIphoneRounded';
import Pool from '@mui/icons-material/PoolRounded';
import Restaurant from '@mui/icons-material/RestaurantRounded';
import Savings from '@mui/icons-material/SavingsRounded';
import School from '@mui/icons-material/SchoolRounded';
import SelfImprovement from '@mui/icons-material/SelfImprovementRounded';
import ShoppingBag from '@mui/icons-material/ShoppingBagRounded';
import SmokingRooms from '@mui/icons-material/SmokingRoomsRounded';
import SportsEsports from '@mui/icons-material/SportsEsportsRounded';
import Star from '@mui/icons-material/StarRounded';
import Tv from '@mui/icons-material/TvRounded';
import WaterDrop from '@mui/icons-material/WaterDropRounded';
import WbSunny from '@mui/icons-material/WbSunnyRounded';

const ICONS = {
  check: Check, smoke: SmokingRooms, drink: LocalBar, coffee: LocalCafe, water: WaterDrop, snack: Icecream, pill: Medication,
  bike: DirectionsBike, swim: Pool, walk: DirectionsWalk, stretch: SelfImprovement, run: DirectionsRun, gym: FitnessCenter,
  sleep: Bedtime, book: AutoStories, write: Edit, study: School, code: Code, art: Brush, music: MusicNote, clean: CleaningServices,
  meal: Restaurant, money: Savings, shop: ShoppingBag, phone: PhoneIphone, game: SportsEsports, tv: Tv, pet: Pets, people: Groups,
  care: CleanHands, sun: WbSunny, heart: Favorite, star: Star,
};

/** An icon on a round tint of `color`. Decorative: always shown beside a name. */
export default function ActionIcon({ icon, color, size = 40 }) {
  const dark = useTheme().palette.mode === 'dark';
  const Icon = ICONS[icon] || Check;
  return (
    <Box
      aria-hidden
      sx={{
        width: size, height: size, flexShrink: 0, borderRadius: '50%', display: 'grid', placeItems: 'center',
        bgcolor: alpha(color, dark ? 0.22 : 0.15), color: dark ? color : darken(color, 0.22),
      }}
    >
      <Icon sx={{ fontSize: size * 0.56 }} />
    </Box>
  );
}
