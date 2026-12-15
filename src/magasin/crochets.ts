import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from 'react-redux';
import type { DispatchKodan, EtatRacine } from './magasin';

export const utiliserDispatchKodan = () => useDispatch<DispatchKodan>();
export const utiliserSelecteurKodan: TypedUseSelectorHook<EtatRacine> = useSelector;
