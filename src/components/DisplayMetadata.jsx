import { fetchMetadata } from "./fetchMetadata";
import { useState } from "react";

const DisplayMetadata = (props) => {
    const [metadata, setMetadata] = useState(null);
    const [show, setShow] = useState(false);

    const handleClick = async () => {
        if (show) {
        setMetadata(null);
        setShow(false);
        return;
        }

        const data = await fetchMetadata(props.imageTitle);
        setMetadata(data);
        setShow(true);
    };
    return (
    <>
      <button style={{
        border: "1px solid black",
        backgroundColor: "transparent",
        outline: "none", // Removes default focus border
        color: "black"
      }}  onClick={handleClick}
      title="Show metadata.">
        {show ? "Hide Metadata" : "Show Metadata"}
      </button>

      {show && metadata && (
        <div>
          <p>Name: {metadata.name}</p>
          <p>Full Path: {metadata.fullPath}</p>
          <p>Type: {metadata.contentType}</p>
          <p>Size: {metadata.size} bytes</p>
          <p>Date created: {metadata.timeCreated}</p>
        </div>
        
      )}
    </>
    );
};


export default DisplayMetadata;