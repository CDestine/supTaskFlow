import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  DndContext,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { io } from "socket.io-client";
import { getBoard, getBoardLists } from "../api/boards";
import { createList, updateList, deleteList } from "../api/lists";
import { createCard, updateCard, deleteCard } from "../api/cards";
import { getLabels } from "../api/labels";
import KanbanColumn from "../components/kanban/KanbanColumn";
import KanbanCard from "../components/kanban/KanbanCard";
import CardModal from "../components/kanban/CardModal";
import Spinner from "../components/ui/Spinner";
import useToast from "../hooks/useToast";
import useDarkMode from "../hooks/useDarkMode";

const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:1337";

const BoardPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { isDark, toggle } = useDarkMode();
  const socketRef = useRef(null);

  const [board, setBoard] = useState(null);
  const [columns, setColumns] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState("");
  const [isCreatingColumn, setIsCreatingColumn] = useState(false);
  const [activeCard, setActiveCard] = useState(null);
  const [editingCard, setEditingCard] = useState(null);
  const [allLabels, setAllLabels] = useState([]);
  const [selectedLabelFilter, setSelectedLabelFilter] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
  );

  useEffect(() => {
    fetchBoard();
    getLabels().then((res) => setAllLabels(res.data || []));
  }, [id]);

  // Connexion socket
  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      console.log(" Connecté au socket");
      socket.emit("join-board", id);
    });

    socket.on("card-updated", (data) => {
      console.log(" Mise à jour reçue:", data);
      toast.success(`Carte mise à jour par ${data.updatedBy}`);
      fetchBoard();
    });

    socket.on("disconnect", () => {
      console.log("🔌 Déconnecté du socket");
    });

    return () => {
      socket.emit("leave-board", id);
      socket.disconnect();
    };
  }, [id]);

  const fetchBoard = async () => {
    setIsLoading(true);
    try {
      const boardData = await getBoard(id);
      setBoard(boardData.data);

      const boardDocumentId = boardData.data.documentId;
      const listsData = await getBoardLists(boardDocumentId);

      const sorted = (listsData.data || [])
        .sort((a, b) => a.order - b.order)
        .map((list) => ({
          ...list,
          cards: (list.cards || []).sort((a, b) => a.order - b.order),
        }));

      setColumns(sorted);
    } catch {
      toast.error("Erreur lors du chargement du board");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddColumn = async (e) => {
    e.preventDefault();
    if (!newColumnTitle.trim()) return;
    setIsCreatingColumn(true);
    try {
      await createList(newColumnTitle.trim(), id, columns.length);
      toast.success("Colonne créée !");
      setNewColumnTitle("");
      setIsAddingColumn(false);
      fetchBoard();
    } catch {
      toast.error("Erreur lors de la création");
    } finally {
      setIsCreatingColumn(false);
    }
  };

  const handleDeleteColumn = async (documentId) => {
    if (
      !confirm("Souhaitez-vous supprimer cette colonne et toutes ses cartes ?")
    )
      return;
    try {
      await deleteList(documentId);
      setColumns((prev) => prev.filter((c) => c.documentId !== documentId));
      toast.success("Colonne supprimée !");
    } catch {
      toast.error("Erreur lors de la suppression");
    }
  };

  const handleRenameColumn = async (documentId, title) => {
    try {
      await updateList(documentId, { title });
      setColumns((prev) =>
        prev.map((c) => (c.documentId === documentId ? { ...c, title } : c)),
      );
      toast.success("Colonne renommée !");
    } catch {
      toast.error("Erreur lors du renommage");
    }
  };

  const handleAddCard = async (listDocumentId, title) => {
    try {
      const column = columns.find((c) => c.documentId === listDocumentId);
      const order = column?.cards?.length || 0;
      await createCard(title, listDocumentId, order);
      toast.success("Carte créée !");
      fetchBoard();
    } catch {
      toast.error("Erreur lors de la création");
    }
  };

  const handleEditCard = (card) => setEditingCard(card);

  const handleSaveCard = async (documentId, data) => {
    try {
      await updateCard(documentId, data);
      toast.success("Carte mise à jour !");
      fetchBoard();
    } catch {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const handleDeleteCard = async (documentId) => {
    if (!confirm("Souhaitez-vous supprimer cette carte ?")) return;
    try {
      await deleteCard(documentId);
      setColumns((prev) =>
        prev.map((col) => ({
          ...col,
          cards: col.cards.filter((c) => c.documentId !== documentId),
        })),
      );
      toast.success("Carte supprimée !");
    } catch {
      toast.error("Erreur lors de la suppression");
    }
  };

  const findColumnByCardId = (cardId) =>
    columns.find((col) =>
      col.cards.some((c) => `card-${c.documentId}` === cardId),
    );

  const handleDragStart = (event) => {
    const { active } = event;
    const column = findColumnByCardId(active.id);
    if (column) {
      const card = column.cards.find(
        (c) => `card-${c.documentId}` === active.id,
      );
      setActiveCard(card);
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveCard(null);
    if (!over) return;

    const activeColumn = findColumnByCardId(active.id);
    if (!activeColumn) return;

    const overColumnDocumentId =
      over.data.current?.columnId ||
      (over.id.toString().startsWith("column-")
        ? over.id.toString().replace("column-", "")
        : findColumnByCardId(over.id)?.documentId);

    if (!overColumnDocumentId) return;

    const previousColumns = structuredClone(columns);
    const activeCardData = activeColumn.cards.find(
      (c) => `card-${c.documentId}` === active.id,
    );
    const destColumn = columns.find(
      (c) => c.documentId === overColumnDocumentId,
    );

    if (!destColumn) return;

    if (activeColumn.documentId === overColumnDocumentId) {
      const oldIndex = activeColumn.cards.findIndex(
        (c) => `card-${c.documentId}` === active.id,
      );
      const newIndex = destColumn.cards.findIndex(
        (c) => `card-${c.documentId}` === over.id,
      );
      if (oldIndex === newIndex) return;

      const newCards = arrayMove(activeColumn.cards, oldIndex, newIndex);
      setColumns((prev) =>
        prev.map((col) =>
          col.documentId === activeColumn.documentId
            ? { ...col, cards: newCards }
            : col,
        ),
      );

      try {
        await Promise.all(
          newCards.map((card, index) =>
            updateCard(card.documentId, { order: index }),
          ),
        );
      } catch {
        setColumns(previousColumns);
        toast.error("Erreur lors du déplacement");
      }
    } else {
      const newSourceCards = activeColumn.cards.filter(
        (c) => c.documentId !== activeCardData.documentId,
      );
      const newDestCards = [
        ...destColumn.cards,
        { ...activeCardData, list: overColumnDocumentId },
      ];

      setColumns((prev) =>
        prev.map((col) => {
          if (col.documentId === activeColumn.documentId)
            return { ...col, cards: newSourceCards };
          if (col.documentId === overColumnDocumentId)
            return { ...col, cards: newDestCards };
          return col;
        }),
      );

      try {
        await updateCard(activeCardData.documentId, {
          list: overColumnDocumentId,
          order: newDestCards.length - 1,
        });
        await Promise.all(
          newSourceCards.map((card, index) =>
            updateCard(card.documentId, { order: index }),
          ),
        );
      } catch {
        setColumns(previousColumns);
        toast.error("Erreur lors du déplacement");
      }
    }
  };

  const filteredColumns = selectedLabelFilter
    ? columns.map((col) => ({
        ...col,
        cards: col.cards.filter((card) =>
          card.labels?.some((l) => l.documentId === selectedLabelFilter),
        ),
      }))
    : columns;

  if (isLoading)
    return (
      <div className="loading-center">
        <Spinner />
      </div>
    );

  return (
    <div className="board-page">
      <nav className="navbar">
        <button className="btn-back" onClick={() => navigate("/")}>
          ← Retour
        </button>
        <h1>{board?.title}</h1>

        {isAddingColumn ? (
          <form onSubmit={handleAddColumn} className="navbar-add-column-form">
            <input
              autoFocus
              value={newColumnTitle}
              onChange={(e) => setNewColumnTitle(e.target.value)}
              placeholder="Nom de la colonne..."
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={isCreatingColumn}
            >
              {isCreatingColumn ? <Spinner size="sm" /> : "Ajouter"}
            </button>
            <button
              type="button"
              className="btn-secondary-nav"
              onClick={() => {
                setIsAddingColumn(false);
                setNewColumnTitle("");
              }}
            >
              Annuler
            </button>
          </form>
        ) : (
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <button
              className="btn-dark-toggle"
              onClick={toggle}
              title="Changer le thème"
            >
              {isDark ? "☀️" : "🌙"}
            </button>
            <button
              className="btn-add-column-nav"
              onClick={() => setIsAddingColumn(true)}
            >
              + Ajouter une colonne
            </button>
          </div>
        )}
      </nav>

      {/* Barre de filtres sous le header */}
      {allLabels.length > 0 && (
        <div className="board-filter-bar">
          <button
            className={`label-filter-btn ${!selectedLabelFilter ? "active" : ""}`}
            onClick={() => setSelectedLabelFilter(null)}
          >
            Tous
          </button>
          {allLabels.map((label) => (
            <button
              key={label.documentId}
              className={`label-filter-btn ${selectedLabelFilter === label.documentId ? "active" : ""}`}
              style={{
                borderColor: label.color,
                backgroundColor:
                  selectedLabelFilter === label.documentId
                    ? label.color
                    : "transparent",
                color:
                  selectedLabelFilter === label.documentId
                    ? "white"
                    : label.color,
              }}
              onClick={() =>
                setSelectedLabelFilter(
                  selectedLabelFilter === label.documentId
                    ? null
                    : label.documentId,
                )
              }
            >
              {label.name}
            </button>
          ))}
        </div>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="kanban-board">
          {filteredColumns.map((column) => (
            <KanbanColumn
              key={column.documentId}
              column={column}
              onAddCard={handleAddCard}
              onEditCard={handleEditCard}
              onDeleteCard={handleDeleteCard}
              onDeleteColumn={handleDeleteColumn}
              onRenameColumn={handleRenameColumn}
            />
          ))}
        </div>

        <DragOverlay>
          {activeCard && (
            <KanbanCard
              card={activeCard}
              onEdit={() => {}}
              onDelete={() => {}}
            />
          )}
        </DragOverlay>
      </DndContext>

      <CardModal
        card={editingCard}
        isOpen={!!editingCard}
        onClose={() => setEditingCard(null)}
        onSave={handleSaveCard}
      />
    </div>
  );
};

export default BoardPage;
