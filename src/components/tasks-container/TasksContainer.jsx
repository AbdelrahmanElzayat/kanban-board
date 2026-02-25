import { useEffect, useState } from "react";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";

import ListBox from "../list-box/ListBox";
import AddEditTaskModal from "../modals/AddEditTaskModal";

import {
  closestCenter,
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import { arrayMove } from "@dnd-kit/sortable";
import ColumnTaskItem from "../list-box/Task";
import { useGetTasksQuery } from "../../redux/apis/taskApi";
const TasksContainer = () => {
  const [activeItem, setActiveItem] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const { data, isLoading } = useGetTasksQuery();

  const [columns, setColumns] = useState(data);
  useEffect(() => {
    if (!isLoading && data) {
      setColumns(data);
    }
  }, [data]);

  const handleEditTask = (task) => {
    setEditData(task);
    setEditOpen(true);
  };

  const handleDeleteTask = (id) => {
    setColumns((prev) => prev?.filter((it) => it.id !== id));
  };

  const handleEditSubmit = (updatedTask) => {
    setColumns((prev) =>
      prev.map((it) =>
        it.id === updatedTask.id ? { ...it, ...updatedTask } : it,
      ),
    );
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
    const found = columns.find((c) => c.id === active.id);
    setActiveItem(found ?? null);
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const overIsColumn = columnsMeta.some((c) => c.id === over.id);

    setColumns((prev) => {
      const activeIndex = prev.findIndex((p) => p.id === active.id);
      if (activeIndex === -1) return prev;
      const activeItem = prev[activeIndex];

      if (overIsColumn) {
        if (activeItem.column === over.id) return prev;
        return prev.map((it) =>
          it.id === active.id ? { ...it, column: over.id } : it,
        );
      } else {
        const overItem = prev.find((p) => p.id === over.id);
        if (!overItem || activeItem.column === overItem.column) return prev;
        return prev.map((it) =>
          it.id === active.id ? { ...it, column: overItem.column } : it,
        );
      }
    });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id === over.id) return;

    setColumns((prev) => {
      const activeIndex = prev.findIndex((p) => p.id === active.id);
      if (activeIndex === -1) return prev;
      const activeItem = prev[activeIndex];

      // هل الـ `over` هو عمود ولا عنصر؟
      const overIsColumn = columnsMeta.some((c) => c.id === over.id);
      if (overIsColumn) {
        // drop على مساحة العمود -> نغيّر column للعنصر ونضعه في نهاية العمود الهدف
        const newArr = prev?.filter((p) => p.id !== active.id);
        const moved = { ...activeItem, column: over.id };
        // نحافظ على ترتيب الأعمدة طبقاً لـ columnsMeta
        const grouped = columnsMeta.flatMap((col) =>
          col.id === over.id
            ? // عند العمود الهدف، نأخذ عناصره من newArr ثم نلحق moved في النهاية
              [...newArr.filter((it) => it.column === col.id), moved]
            : newArr?.filter((it) => it.column === col.id),
        );
        return grouped;
      } else {
        // over هو عنصر تاني -> reorder أو move before/after حسب الأعمدة
        const overIndex = prev.findIndex((p) => p.id === over.id);
        if (overIndex === -1) return prev;
        const overItem = prev[overIndex];

        // حالة داخل نفس العمود -> reorder داخل العمود
        if (activeItem.column === overItem.column) {
          const colId = activeItem.column;
          const columnItems = prev?.filter((it) => it.column === colId);
          const from = columnItems.findIndex((it) => it.id === active.id);
          const to = columnItems.findIndex((it) => it.id === over.id);
          const newColumnItems = arrayMove(columnItems, from, to);

          // نبني الـ flat array حسب ترتيب columnsMeta
          const grouped = columnsMeta.flatMap((col) =>
            col.id === colId
              ? newColumnItems
              : prev?.filter((it) => it.column === col.id),
          );
          return grouped;
        } else {
          // move لعمود تاني: نغير column للـ activeItem ونضعه قبل الـ overItem
          const updatedActive = { ...activeItem, column: overItem.column };
          const withoutActive = prev?.filter((it) => it.id !== active.id);

          // نبني مصفوفة جديدة: للـ column الهدف، نضع العناصر مع inserted element قبل overItem
          const grouped = columnsMeta.flatMap((col) => {
            if (col.id !== overItem.column) {
              return withoutActive?.filter((it) => it.column === col.id);
            } else {
              const targetItems = withoutActive?.filter(
                (it) => it.column === col.id,
              );
              const idx = targetItems.findIndex((it) => it.id === over.id);
              if (idx === -1) return [...targetItems, updatedActive];
              return [
                ...targetItems.slice(0, idx),
                updatedActive,
                ...targetItems.slice(idx),
              ];
            }
          });

          return grouped;
        }
      }
    });
  };

  return (
    <section style={{ width: "100%" }}>
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4, height: "100%" }}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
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
                  setColumns={setColumns}
                  items={columns?.filter((item) => item.column === col.id)}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                />
              </Grid>
            ))}
          </Grid>
          <DragOverlay>
            {activeItem ? (
              <ColumnTaskItem
                id={activeItem.id}
                title={activeItem.title}
                description={activeItem.description}
              />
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
