import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import RouteTransition from './RouteTransition'

/** Persistent shell: the Navbar and Footer never remount between pages. */
export default function Layout() {
  return (
    <>
      <Navbar />
      <RouteTransition />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
