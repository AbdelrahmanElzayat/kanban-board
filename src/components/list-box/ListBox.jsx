import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import CircleIcon from "@mui/icons-material/Circle";
import ColumnTasks from "./ColumnTasks";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import ColumnTaskItem from "./Task";
import Button from "@mui/material/Button";
import { useState } from "react";
import AddEditTaskModal from "../modals/AddEditTaskModal";
import { useAddTaskMutation } from "../../redux/apis/taskApi";

const ListBox = ({
  id,
  title,
  color,
  items = [],
  onEdit,
  onDelete,
  setColumns,
}) => {
  const [addOpen, setAddOpen] = useState(false);
  const [addTask] = useAddTaskMutation();
  const handleAddSubmit = (task) => {
    addTask({ ...task, column: id });
    setColumns((prev) => [...prev, { ...task, column: id }]);
  };

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#EBF0F0",
        borderRadius: "8px",
        border: "1px solid rgba(0,0,0,0.1)",
        maxHeight: "800px",
        overflow: "hidden",
      }}
    >
      {/* title of column */}
      {/* title */}
      <Box sx={{ display: "flex", alignItems: "center", p: 2 }}>
        <CircleIcon sx={{ color, fontSize: "0.75rem", mr: 1 }} />
        <Typography
          sx={{
            fontWeight: 600,
            color: "#333",
            textTransform: "uppercase",
            fontSize: "0.80rem",
            letterSpacing: "0.05em",
          }}
        >
          {title}
        </Typography>
      </Box>

      {/* tasks list */}
      <Box sx={{ flex: 1, overflowY: "auto", px: 1 }}>
        <ColumnTasks id={id}>
          <SortableContext
            items={items.map((it) => it.id)}
            strategy={verticalListSortingStrategy}
          >
            {items.map((it, index) => (
              <ColumnTaskItem
                key={it.id}
                id={it.id}
                index={index}
                title={it.title}
                description={it.description}
                column={it.column}
                color={color}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </SortableContext>
        </ColumnTasks>
      </Box>

      {/* add task button */}
      {/* add button */}
      <Box sx={{ p: 2 }}>
        <Button
          fullWidth
          onClick={() => setAddOpen(true)}
          sx={{
            border: "1px solid #ccc",
            fontSize: "0.75rem",
            fontWeight: 600,
            color: "#555",
            py: "6px",
          }}
        >
          + add task
        </Button>
      </Box>

      <AddEditTaskModal
        open={addOpen}
        setOpen={setAddOpen}
        onSubmit={handleAddSubmit}
      />
    </Box>
  );
};

export default ListBox;
