import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaPlay,
  FaHeart,
  FaHistory,
  FaList,
  FaUser,
  FaUserPlus,
  FaHeadphones,
} from "react-icons/fa";
import { api, mediaUrl } from "../api/api";
import { useAuth } from "../contex/AuthContext";
import { PlayerContext } from "../contex/PlayerContex";
import { FaArrowUpLong } from "react-icons/fa6";

export default function Profile() {
  const { user } = useAuth();
  const { playWithId } = useContext(PlayerContext);
  const [history, setHistory] = useState([]);
  const [liked, setLiked] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const nav = useNavigate();

  useEffect(() => {
    Promise.all([
      api("/users/history"),
      api("/users/liked-songs"),
      api("/playlists"),
    ])
      .then(([h, l, p]) => {
        setHistory(Array.isArray(h) ? h : []);
        setLiked(Array.isArray(l) ? l : []);
        setPlaylists(Array.isArray(p) ? p : []);
      })
      .catch(console.error);
  }, []);

  const initials = (user?.username || "U").slice(0, 1).toUpperCase();
  const shortcuts = [
    {
      label: "Liked Songs",
      count: `${liked.length} tracks`,
      icon: <FaHeart />,
      action: () => nav("/liked"),
      className: "profile-shortcut-liked",
    },
    {
      label: "Recently Played",
      count: `${history.length} tracks`,
      icon: <FaHistory />,
      action: () => nav("/history"),
      className: "profile-shortcut-history",
    },
    {
      label: "Your Playlists",
      count: `${playlists.length} playlists`,
      icon: <FaList />,
      action: () => nav("/playlists"),
      className: "profile-shortcut-playlists",
    },
    {
      label: "Following",
      count: `${user?.followedArtists?.length || 0} artists`,
      icon: <FaUserPlus />,
      action: () => nav("/artists"),
      className: "profile-shortcut-following",
    },
  ];

  return (
    <div className="page-padding profile-page profile-redesign">
      <section className="profile-hero">
        <div className="profile-hero-art">
          <span>YOUR SOUND,</span>
          <span>YOUR SPACE.</span>
        </div>
        <div className="profile-hero-content">
          <div className="profile-avatar-large">{initials}</div>
          <div className="profile-copy">
            <span className="eyebrow">LISTENER PROFILE</span>
            <h1>{user?.username || "Music lover"}</h1>
            {user?.email && <p>{user.email}</p>}
            <div className="profile-stats">
              <span>
                <b>{liked.length}</b>
                <small>Liked songs</small>
              </span>
              <span>
                <b>{history.length}</b>
                <small>Recent plays</small>
              </span>
              <span>
                <b>{playlists.length}</b>
                <small>Playlists</small>
              </span>
              <span>
                <b>{user?.followedArtists?.length || 0}</b>
                <small>Following</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="profile-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR COLLECTION</span>
            <h2>Music shortcuts</h2>
          </div>
        </div>
        <div className="profile-shortcuts">
          {shortcuts.map((item) => (
            <button
              className={item.className}
              key={item.label}
              onClick={item.action}
            >
              <span className="profile-shortcut-icon">{item.icon}</span>
              <b>{item.label}</b>
              <small>{item.count}</small>
              <span className="profile-shortcut-arrow">
                <FaArrowUpLong />
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="profile-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span>
            <h2>Recently played</h2>
          </div>
          <button className="section-link" onClick={() => nav("/history")}>
            View all ↗
          </button>
        </div>
        {history.some((row) => row.song) ? (
          <div className="profile-recent-grid">
            {history.slice(0, 6).map(
              (row) =>
                row.song && (
                  <article
                    className="profile-recent-card"
                    key={row._id}
                    onClick={() => playWithId(row.song._id)}
                  >
                    <img
                      src={mediaUrl(row.song.coverImage)}
                      alt={row.song.title || "Song cover"}
                    />
                    <div>
                      <b>{row.song.title}</b>
                      <span>{row.song.artist?.name || "Unknown artist"}</span>
                    </div>
                    <button aria-label={`Play ${row.song.title}`}>
                      <FaPlay />
                    </button>
                  </article>
                ),
            )}
          </div>
        ) : (
          <div className="profile-empty-state">
            <FaHeadphones />
            <div>
              <h3>Your listening journey starts here</h3>
              <p>Play some music and your recent tracks will appear here.</p>
            </div>
            <button className="primary-action" onClick={() => nav("/browse")}>
              Explore music
            </button>
          </div>
        )}
      </section>

      <section className="profile-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR TASTE</span>
            <h2>Artists you follow</h2>
          </div>
        </div>
        {user?.followedArtists?.length ? (
          <div className="followed-list profile-followed-list">
            {user.followedArtists.map((a) => (
              <button key={a._id} onClick={() => nav(`/artist/${a._id}`)}>
                <img src={mediaUrl(a.image)} alt={a.name} />
                <span>{a.name}</span>
                <FaUser />
              </button>
            ))}
          </div>
        ) : (
          <div className="profile-empty-state">
            <FaUserPlus />
            <div>
              <h3>Find your next favourite artist</h3>
              <p>Follow artists to keep their music close.</p>
            </div>
            <button className="primary-action" onClick={() => nav("/artists")}>
              Discover artists
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
