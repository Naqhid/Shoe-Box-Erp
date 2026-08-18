import MaterialTransaction from "./MaterialTransaction";

function FSCMaterial() {
  return (
    <MaterialTransaction
      resource="fsc"
      title="FSC Material"
      description="Manage FSC paper material consumption"
      fsc
    />
  );
}

export default FSCMaterial;