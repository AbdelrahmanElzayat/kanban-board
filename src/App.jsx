import Box from "@mui/material/Box";
import Header from "./components/layout/Header";
import TasksContainer from "./components/tasks-container/TasksContainer";

const App = () => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        width: "100%",
      }}
    >
      <Header />
      <main
        style={{
          flex: 1,
          overflow: "hidden",
          width: "100%",
          height: "100%",
          backgroundColor: "#ccc",
        }}
      >
        <TasksContainer />
      </main>
    </Box>
  );
};

export default App;
