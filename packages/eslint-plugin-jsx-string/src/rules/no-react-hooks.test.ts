import { runRule } from "../rule-tester";


runRule("no-react-hooks", {
  valid: [
    "const data = fetchData();",
    "function MyComp() { return null; }",
    // jsx-string's own context API and other non-React `use*` helpers.
    "const theme = useContext(ThemeContext);",
    "const docs = useDocs();",
  ],
  invalid: [
    {
      code: "const [state, setState] = useState(0);",
      errors: [{ messageId: "useState" }],
    },
    {
      code: "useEffect(() => {}, []);",
      errors: [{ messageId: "useEffect" }],
    },

    {
      code: "const ref = useRef();",
      errors: [{ messageId: "noHook", data: { name: "useRef" } }],
    },
  ],
});
