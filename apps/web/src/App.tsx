import { MarkerPayloadSchema } from "@hypercut/shared";
import { Marker as MARKER_NAME } from "@hypercut/composition";

function App() {
  const marker = MarkerPayloadSchema.parse({
    marker: "hypercut-web-scaffold",
    metadata: {
      built: "vite",
      compiler: "oxc-transform-react",
    },
  });

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold mb-4">Hypercut Web</h1>
        <div className="font-mono text-sm text-gray-600 mb-4">
          <p>marker: {marker.marker}</p>
          <p>built with: {marker.metadata.built}</p>
          <p>composition marker: {MARKER_NAME}</p>
        </div>
      </div>
    </div>
  );
}

export default App;
