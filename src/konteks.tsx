import React, {createContext, useContext} from 'react';
import type {DataVideo} from './types';

type Isi = Pick<DataVideo, 'ikon' | 'efek'>;
const Konteks = createContext<Isi>({ikon: {}, efek: null});

export const PenyediaData: React.FC<{data: Isi; children: React.ReactNode}> = ({data, children}) => (
  <Konteks.Provider value={data}>{children}</Konteks.Provider>
);

export const useDataVideo = () => useContext(Konteks);
