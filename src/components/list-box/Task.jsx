import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import MoreVertIcon from "@mui/icons-material/MoreVert";

const Task = ({ id, title, description, column, color, onEdit, onDelete }) => {
  const [anchorEl, setAnchorEl] = useState(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleMenuOpen = (e) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
  };

  const handleMenuClose = () => setAnchorEl(null);

  const handleEdit = () => {
    handleMenuClose();
    onEdit?.({ id, title, description });
  };

  const handleDelete = () => {
    handleMenuClose();
    onDelete?.(id);
  };

  return (
    <Box
      data-dragging={isDragging}
      ref={setNodeRef}
      style={style}
      {...attributes}
      sx={{
        p: 2,
        borderRadius: 1,
        bgcolor: "#fff",
        boxShadow: 1,
        border: "1px solid rgba(0,0,0,0.04)",
        display: "flex",
        alignItems: "flex-start",
        gap: 1,
      }}
      className="Item"
    >
      {/* Draggable content area */}
      <Box {...listeners} sx={{ flex: 1, minWidth: 0, cursor: "grab" }}>
        <Typography sx={{ fontWeight: 600, fontSize: "0.95rem" }}>
          {title}
        </Typography>
        <Typography sx={{ fontSize: "0.8rem", color: "text.secondary" }}>
          {description}
        </Typography>
        <Typography
          sx={{
            fontSize: "0.7rem",
            color,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          {column}
        </Typography>
      </Box>

      {/* 3- menu */}
      <IconButton size="small" onClick={handleMenuOpen} sx={{ flexShrink: 0 }}>
        <MoreVertIcon fontSize="small" />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEdit}>Edit</MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: "error.main" }}>
          Delete
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default Task;
