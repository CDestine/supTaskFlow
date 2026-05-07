import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const getInitials = (user) => {
  if (user.username) return user.username.slice(0, 2).toUpperCase();
  if (user.email) return user.email.slice(0, 2).toUpperCase();
  return "??";
};

const getAvatarColor = (id) => {
  const colors = [
    "#0052cc",
    "#00875a",
    "#de350b",
    "#ff991f",
    "#8b5cf6",
    "#06b6d4",
  ];
  return colors[id % colors.length];
};

const KanbanCard = ({ card, onEdit, onDelete }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `card-${card.documentId}`,
    data: { type: "card", card },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const isOverdue = card.duedate && new Date(card.duedate) < new Date();

  return (
    <div ref={setNodeRef} style={style} className="kanban-card">
      <div className="kanban-card-drag" {...attributes} {...listeners}>
        ⠿
      </div>
      <div className="kanban-card-content">
        <p className="kanban-card-title">{card.title}</p>

        {card.description && (
          <p className="kanban-card-description">{card.description}</p>
        )}

        {card.labels?.length > 0 && (
          <div className="kanban-card-labels">
            {card.labels.map((label) => (
              <span
                key={label.documentId}
                className="label"
                style={{ backgroundColor: label.color }}
              >
                {label.name}
              </span>
            ))}
          </div>
        )}

        {card.duedate && (
          <p className={`kanban-card-due ${isOverdue ? "overdue" : ""}`}>
            📅 {new Date(card.duedate).toLocaleDateString()}
          </p>
        )}

        {card.members?.length > 0 && (
          <div className="kanban-card-members">
            {card.members.map((member) => (
              <span
                key={member.id}
                className="kanban-card-avatar"
                style={{ backgroundColor: getAvatarColor(member.id) }}
                title={member.username || member.email}
              >
                {getInitials(member)}
              </span>
            ))}
          </div>
        )}

        <div className="kanban-card-actions">
          <button className="card-btn-edit" onClick={() => onEdit(card)}>
            Éditer
          </button>
          <button
            className="card-btn-delete"
            onClick={() => onDelete(card.documentId)}
          >
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
};

export default KanbanCard;
