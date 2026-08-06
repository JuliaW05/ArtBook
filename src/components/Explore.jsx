import '../styles/App.css';
import { useState } from 'react';
import FileSearch from './FileSearch';
import ExploreDisplay from './ExploreDisplay.jsx'

const Explore = () => {
    return (<>
        <h3>Explore page</h3>
        <ExploreDisplay />
    </>);
}

export default Explore;