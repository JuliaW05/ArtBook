const UserCard = ({ user }) => {
    return (
        <div
            className="user-card"
            onClick={() => {
                window.location.href = `/account/${user.username}`;
            }}
            style={{ cursor: "pointer", margin: "10px" }}
        >
            <img width="100" src={user.url} alt={user.username} />
            <h5>{user.username}</h5>
        </div>
    );
};

export default UserCard;