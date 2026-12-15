import { createContext, useContext } from 'react'
export const IntroContext = createContext(false)  // true once the loader has finished
export const useIntroReady = () => useContext(IntroContext)
