import {createBrowserRouter, RouterProvider} from 'react-router-dom'
import LibraryApp from './pages/Home'



const Router = () => {
    const router = createBrowserRouter([
        {
            path: '/',
            element: <LibraryApp />
        }

        // 404 Not Found page
        // {
        //     path: '*',
        //     element: <NotFoundPage />
        // }
    ])

    return (
        <RouterProvider router={router}/>
    )
}

export default Router