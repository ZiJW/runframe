import * as bom from "circuit-json-to-bom-csv"
import { registerDynamicModule } from "@tscircuit/internal-dynamic-import"
registerDynamicModule("circuit-json-to-bom-csv",bom)
import {createRoot} from "react-dom/client"
import { RunFrameStaticBuildViewer } from "lib/components/RunFrameStaticBuildViewer/RunFrameStaticBuildViewer"
const files=["controller","power-module"].map(name=>({
  filePath: "boards/"+name+".board.tsx",
  fileStaticAssetUrl: "/example-static-gallery/boards/"+name+"/circuit.json"
}))
window.changes=[]
createRoot(document.getElementById("app")!).render(
 <RunFrameStaticBuildViewer files={files} defaultToFullScreen={false}
   showFileMenu={false} projectName="tsci build --site gallery"
   tabSelected="bom" initialCircuitPath={files[0].filePath}
   onCircuitJsonPathChange={path=>window.changes.push(path)} />
)
