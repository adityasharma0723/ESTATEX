import EditorialPage,{PageHero,PageAction} from '../../components/layout/EditorialPage';
import Navbar from '../../components/layout/Navbar';
export default function NotFound(){
  return <><Navbar/><EditorialPage><PageHero label="404 / Page unavailable" title={<>A little <em>off the map.</em></>} description="This page may have moved or is no longer available. Get back to a familiar place." image="/editorial/doorway.webp" imageAlt="Modern architectural entrance"><div className="ex-page-actions"><PageAction to="/">Back to home</PageAction><PageAction to="/properties" secondary>Explore properties</PageAction></div></PageHero></EditorialPage></>
}
