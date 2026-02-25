import { useDroppable } from "@dnd-kit/core";
import Box from "@mui/material/Box";
const ColumnTasks = ({ id, children }) => {
  const { isOver, setNodeRef } = useDroppable({ id });

  return (
    <Box
      ref={setNodeRef}
      sx={{
        minHeight: 200,
        p: 2,
        display: "flex",
        flexDirection: "column",
        gap: 2,
        transition: "background .15s",
        background: isOver ? "rgba(0,0,0,0.03)" : "transparent",
      }}
      className="Column"
    >
      {children}
    </Box>
  );
};

export default ColumnTasks;
