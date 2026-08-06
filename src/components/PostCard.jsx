const PostCard = ({post, selectPost, userId}) => {
    const canDrag = userId === post.userId;

    const handleDragStart = (e) => {
        e.dataTransfer.setData("postId", post.id);
        e.dataTransfer.effectAllowed = "move";
    };

    return (
        <><div
        className="post-card"
        draggable={canDrag}
        onDragStart={handleDragStart}
        onClick={() => selectPost(post)}
        style={{ cursor: 'pointer', margin:'10px '}}
        >
            <img width='200' src={post.url} alt={post.title} />
            <h5>{post.title}</h5>
        </div>
        </>
    )
}

export default PostCard;