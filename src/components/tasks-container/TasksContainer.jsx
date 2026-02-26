import { useEffect, useRef, useState } from "react";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";

import ListBox from "../list-box/ListBox";
import AddEditTaskModal from "../modals/AddEditTaskModal";

import {
  closestCorners,
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import { arrayMove } from "@dnd-kit/sortable";
import ColumnTaskItem from "../list-box/Task";
import {
  useDeleteTaskMutation,
  useGetTasksQuery,
  useUpdateTaskMutation,
} from "../../redux/apis/taskApi";

const TasksContainer = () => {
  const [activeItem, setActiveItem] = useState(null);
  const originalColumnRef = useRef(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState(null);

  const { data, isLoading } = useGetTasksQuery();

  const [deleteTask] = useDeleteTaskMutation();
  const [editTask] = useUpdateTaskMutation();

  const [columns, setColumns] = useState([]);
  const columnsRef = useRef([]); // دايماً يحمل أحدث حالة للبيانات
  const isFirstLoad = useRef(true);

  useEffect(() => {
    if (!isLoading && data && isFirstLoad.current) {
      setColumns(data);
      columnsRef.current = data;
      isFirstLoad.current = false;
    }
  }, [isLoading, data]);

  // تحديث الـ Ref مع كل تغيير في الـ State
  useEffect(() => {
    columnsRef.current = columns;
  }, [columns]);

  const handleEditTask = (task) => {
    setEditData(task);
    setEditOpen(true);
  };

  const handleDeleteTask = async (id) => {
    try {
      await deleteTask(Number(id)).unwrap();
      setColumns((prev) => prev.filter((it) => it.id !== id));
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const handleEditSubmit = async (updatedTask) => {
    try {
      await editTask({ id: updatedTask.id, ...updatedTask }).unwrap();
      setColumns((prev) =>
        prev?.map((it) =>
          it.id === updatedTask.id ? { ...it, ...updatedTask } : it,
        ),
      );
    } catch (err) {
      console.error("Edit failed", err);
    }
  };

  const columnsMeta = [
    { id: "backlog", title: "Backlog", color: "#3B82F6" },
    { id: "in progress", title: "In Progress", color: "#F59E0B" },
    { id: "review", title: "Review", color: "#8B5CF6" },
    { id: "done", title: "Done", color: "#10B981" },
  ];

  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragStart = (event) => {
    const { active } = event;
    const found = columnsRef.current.find((c) => c.id === active.id);
    setActiveItem(found ?? null);
    originalColumnRef.current = found?.column ?? null;
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const overIsColumn = columnsMeta.some((c) => c.id === over.id);

    setColumns((prev) => {
      const activeItem = prev.find((p) => p.id === active.id);
      if (!activeItem) return prev;

      let targetColumn = activeItem.column;
      if (overIsColumn) {
        targetColumn = over.id;
      } else {
        const overItem = prev.find((p) => p.id === over.id);
        if (overItem) targetColumn = overItem.column;
      }

      if (activeItem.column === targetColumn) return prev;

      return prev.map((it) =>
        it.id === active.id ? { ...it, column: targetColumn } : it,
      );
    });
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over) {
      setActiveItem(null);
      return;
    }

    const activeItem = columnsRef.current.find((p) => p.id === active.id);
    if (!activeItem) {
      setActiveItem(null);
      return;
    }

    const finalColumn = activeItem.column;
    const columnChanged = finalColumn !== originalColumnRef.current;

    // تحديث الترتيب النهائي محلياً
    if (active.id !== over.id) {
      const overIsColumn = columnsMeta.some((c) => c.id === over.id);
      setColumns((prev) => {
        const activeIdx = prev.findIndex((i) => i.id === active.id);
        if (overIsColumn) {
          const filtered = prev.filter((i) => i.id !== active.id);
          return [...filtered, { ...prev[activeIdx], column: over.id }];
        } else {
          const overIdx = prev.findIndex((i) => i.id === over.id);
          return arrayMove(prev, activeIdx, overIdx);
        }
      });
    }

    if (columnChanged) {
      try {
        await editTask({
          id: activeItem.id,
          column: finalColumn,
        }).unwrap();
      } catch (err) {
        console.error("Sync failed", err);
      }
    }

    setActiveItem(null);
    originalColumnRef.current = null;
  };

  return (
    <section style={{ width: "100%" }}>
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4, height: "100%" }}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <Grid container spacing={2} columnSpacing={2}>
            {columnsMeta.map((col) => (
              <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={col.id}>
                <ListBox
                  id={col.id}
                  title={col.title}
                  color={col.color}
                  items={columns.filter((item) => item.column === col.id)}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                  setColumns={setColumns}
                />
              </Grid>
            ))}
          </Grid>
          <DragOverlay>
            {activeItem ? (
              <Box
                sx={{
                  transform: "rotate(3deg)",
                  opacity: 0.8,
                  cursor: "grabbing",
                }}
              >
                <ColumnTaskItem
                  id={activeItem.id}
                  title={activeItem.title}
                  description={activeItem.description}
                />
              </Box>
            ) : null}
          </DragOverlay>
        </DndContext>
      </Container>

      <AddEditTaskModal
        open={editOpen}
        setOpen={setEditOpen}
        initialData={editData}
        onSubmit={handleEditSubmit}
      />
    </section>
  );
};

export default TasksContainer;
