import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getBoards, createBoard, deleteBoard } from "../api/boards";
import { logout } from "../api/auth";
import useAuthStore from "../store/authStore";
import useToast from "../hooks/useToast";
import useDarkMode from "../hooks/useDarkMode";
import Spinner from "../components/ui/Spinner";

const HomePage = () => {
  const [boards, setBoards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState("");
  const [showForm, setShowForm] = useState(false);
  const clearUser = useAuthStore((state) => state.clearUser);
  const toast = useToast();
  const navigate = useNavigate();
  const { isDark, toggle } = useDarkMode();

  useEffect(() => {
    fetchBoards();
  }, []);

  const fetchBoards = async () => {
    setIsLoading(true);
    try {
      const data = await getBoards();
      setBoards(data.data || []);
    } catch {
      toast.error("Erreur lors du chargement des boards");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!newBoardTitle.trim()) return;
    setIsCreating(true);
    try {
      await createBoard(newBoardTitle.trim());
      toast.success("Board créé !");
      setNewBoardTitle("");
      setShowForm(false);
      fetchBoards();
    } catch {
      toast.error("Erreur lors de la création");
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteBoard = async (documentId, e) => {
    e.stopPropagation();
    if (!confirm("Supprimer ce board ?")) return;
    try {
      await deleteBoard(documentId);
      setBoards((prev) => prev.filter((b) => b.documentId !== documentId));
      toast.success("Board supprimé !");
    } catch {
      toast.error("Erreur lors de la suppression");
    }
  };

  const handleLogout = () => {
    logout();
    clearUser();
  };

  return (
    <div className="home-page">
      <nav className="navbar">
        <h1>SupTaskFlow</h1>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <button
            className="btn-dark-toggle"
            onClick={toggle}
            title="Changer le thème"
          >
            {isDark ? "☀️" : "🌙"}
          </button>
          <button className="btn-logout" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </nav>

      <div className="home-content">
        <div className="home-header">
          <h2>Mes Boards</h2>
          <button
            className="btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            + Nouveau Board
          </button>
        </div>

        {showForm && (
          <form className="create-board-form" onSubmit={handleCreateBoard}>
            <input
              type="text"
              value={newBoardTitle}
              onChange={(e) => setNewBoardTitle(e.target.value)}
              placeholder="Nom du board..."
              autoFocus
            />
            <button type="submit" className="btn-primary" disabled={isCreating}>
              {isCreating ? <Spinner size="sm" /> : "Créer"}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowForm(false)}
            >
              Annuler
            </button>
          </form>
        )}

        {isLoading ? (
          <div className="loading-center">
            <Spinner />
          </div>
        ) : boards.length === 0 ? (
          <div className="empty-state">
            <p>Vous n'avez pas encore de board.</p>
            <p>Créez votre premier board pour commencer !</p>
          </div>
        ) : (
          <div className="boards-grid">
            {boards.map((board) => (
              <div
                key={board.documentId}
                className="board-card"
                onClick={() => navigate(`/board/${board.documentId}`)}
              >
                <h3>{board.title}</h3>
                <button
                  className="btn-delete"
                  onClick={(e) => handleDeleteBoard(board.documentId, e)}
                >
                  Supprimer
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
