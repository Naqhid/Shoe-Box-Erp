import MaterialTransaction from "./MaterialTransaction";

function NonFSCMaterial() {

  return (
    <MaterialTransaction
      resource="nonfsc"
      title="Non-FSC Material"
      description="Manage non-FSC paper material consumption"
    />
  );

}

export default NonFSCMaterial;