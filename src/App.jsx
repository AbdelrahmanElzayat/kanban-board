import Box from "@mui/material/Box";
import Header from "./components/layout/Header";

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
    </Box>
  );
};

export default App;
