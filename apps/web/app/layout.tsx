import './globals.css';
import {ServiceWorker} from './service-worker';
export const metadata={title:'Applywise — Job Application Tracker',description:'Your job search, organized.',manifest:'/manifest.webmanifest'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><ServiceWorker/>{children}</body></html>}
