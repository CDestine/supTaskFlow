import { useState } from "react";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import KanbanCard from "./KanbanCard";
import Spinner from "../ui/Spinner";

const KanbanColumn = ({
  column,
  onAddCard,
  onEditCard,
  onDeleteCard,
  onDeleteColumn,
  onRenameColumn,
}) => {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [columnTitle, setColumnTitle] = useState(column.title);
  const [isHovered, setIsHovered] = useState(false);

  const { setNodeRef } = useDroppable({ id: `column-${column.documentId}` });

  const headerColor = column.color || "#4c9aff";
  const textColor = "#172b4d";

  const handleAddCard = async (e) => {
    e.preventDefault();
    if (!newCardTitle.trim()) return;
    setIsLoading(true);
    await onAddCard(column.documentId, newCardTitle.trim());
    setNewCardTitle("");
    setIsAddingCard(false);
    setIsLoading(false);
  };

  const handleRename = async (e) => {
    e.preventDefault();
    if (!columnTitle.trim()) return;
    await onRenameColumn(column.documentId, columnTitle.trim());
    setIsEditing(false);
  };

  const cardIds = column.cards?.map((c) => `card-${c.documentId}`) || [];

  return (
    <div className="kanban-column">
      <div
        className="kanban-column-header"
        style={{ backgroundColor: headerColor }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {isEditing ? (
          <form onSubmit={handleRename} style={{ flex: 1 }}>
            <input
              autoFocus
              value={columnTitle}
              onChange={(e) => setColumnTitle(e.target.value)}
              onBlur={handleRename}
              className="column-title-input"
            />
          </form>
        ) : (
          <h3 onClick={() => setIsEditing(true)} style={{ color: textColor }}>
            {column.title}
          </h3>
        )}
        <button
          className="column-btn-delete"
          onClick={() => onDeleteColumn(column.documentId)}
          style={{
            opacity: isHovered ? 1 : 0,
            pointerEvents: isHovered ? "auto" : "none",
          }}
        >
          Supprimer
        </button>
      </div>

      <div ref={setNodeRef} className="kanban-column-cards">
        <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
          {column.cards?.length === 0 && (
            <p className="empty-column">Aucune carte</p>
          )}
          {column.cards?.map((card) => (
            <KanbanCard
              key={card.documentId}
              card={card}
              onEdit={onEditCard}
              onDelete={onDeleteCard}
            />
          ))}
        </SortableContext>
      </div>

      <div className="kanban-column-footer">
        {isAddingCard ? (
          <form onSubmit={handleAddCard}>
            <input
              autoFocus
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              placeholder="Titre de la carte..."
            />
            <div className="card-form-actions">
              <button
                type="submit"
                className="btn-primary"
                disabled={isLoading}
              >
                {isLoading ? <Spinner size="sm" /> : "Ajouter"}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setIsAddingCard(false)}
              >
                Annuler
              </button>
            </div>
          </form>
        ) : (
          <button
            className="btn-add-card"
            onClick={() => setIsAddingCard(true)}
          >
            + Ajouter une carte
          </button>
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;
