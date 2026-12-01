import {BrowserRouter,Routes,Route} from 'react-router-dom';
import {AuthProvider} from './context/AuthContext';
import {Header,Footer,Protected} from './components/Common';
import Home from './pages/Home';import Shop from './pages/Shop';import Details from './pages/Details';import Artists from './pages/Artists';import Artist from './pages/Artist';
import {Login,Register} from './pages/Auth';import {Profile,Wishlist,Cart,Checkout,Orders} from './pages/Account';import {ArtistDashboard,ProductForm,AdminDashboard} from './pages/Dashboards';
import './styles.css';
function Layout(){return <><Header/><Routes>
<Route path="/" element={<Home/>}/><Route path="/products" element={<Shop/>}/><Route path="/products/:id" element={<Details/>}/><Route path="/artists" element={<Artists/>}/><Route path="/artists/:id" element={<Artist/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/>
<Route path="/profile" element={<Protected><Profile/></Protected>}/><Route path="/wishlist" element={<Protected><Wishlist/></Protected>}/><Route path="/cart" element={<Protected><Cart/></Protected>}/><Route path="/checkout" element={<Protected><Checkout/></Protected>}/><Route path="/orders" element={<Protected><Orders/></Protected>}/>
<Route path="/artist" element={<Protected roles={['artist']}><ArtistDashboard/></Protected>}/><Route path="/artist/products/new" element={<Protected roles={['artist']}><ProductForm/></Protected>}/><Route path="/artist/products/:id/edit" element={<Protected roles={['artist']}><ProductForm edit/></Protected>}/><Route path="/admin" element={<Protected roles={['admin']}><AdminDashboard/></Protected>}/>
<Route path="*" element={<main className="center-page"><h1>Page not found</h1><a href="/">Return home</a></main>}/>
</Routes><Footer/></>}
export default function App(){return <BrowserRouter><AuthProvider><Layout/></AuthProvider></BrowserRouter>}
