import { useState, useEffect } from "react";
import Modal from "../ui/Modal";
import Spinner from "../ui/Spinner";
import { getLabels } from "../../api/labels";
import { getUsers } from "../../api/cards";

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

const CardModal = ({ card, isOpen, onClose, onSave }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [allLabels, setAllLabels] = useState([]);
  const [selectedLabels, setSelectedLabels] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);

  useEffect(() => {
    getLabels().then((res) => setAllLabels(res.data || []));
    getUsers().then((res) => setAllUsers(Array.isArray(res) ? res : []));
  }, []);

  useEffect(() => {
    if (card) {
      setTitle(card.title || "");
      setDescription(card.description || "");
      setDueDate(card.duedate ? card.duedate.slice(0, 10) : "");
      setSelectedLabels((card.labels || []).map((l) => l.documentId));
      setSelectedMembers((card.members || []).map((m) => m.id));
    }
  }, [card]);

  const toggleLabel = (documentId) => {
    setSelectedLabels((prev) =>
      prev.includes(documentId)
        ? prev.filter((id) => id !== documentId)
        : [...prev, documentId],
    );
  };

  const toggleMember = (userId) => {
    setSelectedMembers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    await onSave(card.documentId, {
      title,
      description,
      duedate: dueDate || null,
      labels: selectedLabels,
      members: selectedMembers,
    });
    setIsLoading(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Éditer la carte">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Titre</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="Décrivez la tâche..."
          />
        </div>
        <div className="form-group">
          <label>Date d'échéance</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label>Labels</label>
          <div className="labels-selector">
            {allLabels.map((label) => (
              <button
                key={label.documentId}
                type="button"
                className={`label-option ${selectedLabels.includes(label.documentId) ? "selected" : ""}`}
                style={{
                  backgroundColor: selectedLabels.includes(label.documentId)
                    ? label.color
                    : "transparent",
                  borderColor: label.color,
                  color: selectedLabels.includes(label.documentId)
                    ? "white"
                    : label.color,
                }}
                onClick={() => toggleLabel(label.documentId)}
              >
                {label.name}
              </button>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label>Membres assignés</label>
          <div className="members-selector">
            {allUsers.map((user) => (
              <button
                key={user.id}
                type="button"
                className={`member-option ${selectedMembers.includes(user.id) ? "selected" : ""}`}
                onClick={() => toggleMember(user.id)}
              >
                <span
                  className="member-avatar"
                  style={{ backgroundColor: getAvatarColor(user.id) }}
                >
                  {getInitials(user)}
                </span>
                <span className="member-name">
                  {user.username || user.email}
                </span>
                {selectedMembers.includes(user.id) && (
                  <span className="member-check">✓</span>
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="modal-actions">
          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? <Spinner size="sm" /> : "Sauvegarder"}
          </button>
          <button type="button" className="btn-secondary" onClick={onClose}>
            Annuler
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CardModal;
