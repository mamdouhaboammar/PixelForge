/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React from 'react';
import { CreativeDirectorPage } from '../modules/creative-director/ui/CreativeDirectorPage';
import { Language } from '../types';

interface Props {
   language: Language;
}

/**
 * DirectorWorkspace Overlay
 * 
 * Replaces the previous "Mock" DirectorWorkspace with the full
 * CreativeDirectorPage implemented in Sprint 3.
 */
export const DirectorWorkspace: React.FC<Props> = ({ language }) => {
   return (
      <div className="h-[calc(100vh-10rem)] w-full overflow-hidden rounded-[2rem] border border-gray-800 shadow-2xl relative">
         <CreativeDirectorPage />
      </div>
   );
};

