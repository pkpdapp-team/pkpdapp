import {
  Box,
  Button,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { useSelector } from "react-redux";
import { RootState } from "../../app/store";
import {
  Compound,
  CompoundRead,
  EfficacyExperimentRead,
  ProjectRead,
  useCompoundRetrieveQuery,
  useCompoundUpdateMutation,
  useEfficacyExperimentCreateMutation,
  useEfficacyExperimentListQuery,
  useProjectRetrieveQuery,
  useUnitListQuery,
} from "../../app/backendApi";
import { useUnits } from "../results/useUnits";
import { UnitReadWithCompatible } from "../../shared/unitConversion";
import { useForm, useFormState } from "react-hook-form";
import FloatField from "../../components/FloatField";
import { FC, useCallback, useEffect, useState } from "react";
import SelectField from "../../components/SelectField";
import { selectIsProjectShared } from "../login/loginSlice";
import { TableHeader } from "../../components/TableHeader";
import HelpButton from "../../components/HelpButton";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import { getTableHeight } from "../../shared/calculateTableHeights";
import useDirty from "../../hooks/useDirty";
import { EfficacyExperimentForm } from "./EfficacyExperimentForm";

export const DOUBLE_TABLE_SECOND_BREAKPOINTS = [
  {
    minHeight: 1100,
    tableHeight: "50vh",
  },
  {
    minHeight: 1000,
    tableHeight: "47vh",
  },
  {
    minHeight: 900,
    tableHeight: "45vh",
  },
  {
    minHeight: 800,
    tableHeight: "40vh",
  },
  {
    minHeight: 700,
    tableHeight: "37vh",
  },
  {
    minHeight: 600,
    tableHeight: "30vh",
  },
  {
    minHeight: 500,
    tableHeight: "28vh",
  },
];

// Grid breakpoints follow viewport width, not the (chat-panel-shrunk) content
// area, so keep form columns from collapsing when the chat is open.
const FIELD_COLUMN_MIN_WIDTH = "24rem";

interface DrugFormProps {
  project: ProjectRead;
  compound: CompoundRead;
  units: UnitReadWithCompatible[];
  efficacyExperiments: EfficacyExperimentRead[];
}
const DrugForm: FC<DrugFormProps> = ({
  project,
  compound,
  units,
  efficacyExperiments,
}) => {
  const [updateCompound] = useCompoundUpdateMutation();
  const [createEfficacyExperiment] = useEfficacyExperimentCreateMutation();

  const isSharedWithMe = useSelector((state: RootState) =>
    selectIsProjectShared(state, project),
  );
  const [isEditIndex, setIsEditIndex] = useState<number | null>(null);

  // create a form for the compound data using react-hook-form
  const { reset, handleSubmit, control } = useForm<Compound>({
    defaultValues: compound,
  });
  const { isDirty, defaultValues } = useFormState({ control });
  useDirty(isDirty);

  const submitForm = useCallback(
    async (data: Compound) => {
      if (compound?.id && isDirty) {
        reset(data);
        await updateCompound({
          id: compound.id,
          compound: data,
        });
      }
    },
    [compound, updateCompound, isDirty, reset],
  );

  useEffect(() => {
    if (isDirty) {
      const submit = handleSubmit(submitForm);
      submit();
    }
  }, [isDirty, handleSubmit, submitForm]);

  const addNewEfficacyExperiment = async () => {
    const newExperiment = await createEfficacyExperiment({
      efficacyExperiment: {
        name: "",
        c50: compound.target_concentration || 0,
        c50_unit: compound.target_concentration_unit || 0,
        hill_coefficient: 1,
        compound: compound.id,
      },
    }).unwrap();
    // If this is the first experiment created, select it by default.
    if (efficacyExperiments?.length === 0) {
      reset({
        ...compound,
        use_efficacy: newExperiment.id,
      });
      updateCompound({
        id: compound.id,
        compound: {
          ...compound,
          use_efficacy: newExperiment.id,
        } as CompoundRead,
      });
    }
  };

  const isEfficacySelected = (id: number) => {
    const efficacy_experiment = efficacyExperiments?.find(
      (e) => (e as EfficacyExperimentRead).id === id,
    ) as EfficacyExperimentRead;
    if (compound.use_efficacy === null) {
      return false;
    }
    return efficacy_experiment?.id === defaultValues?.use_efficacy;
  };

  const handleSelectEfficacy = (id: number) => {
    const efficacy_experiment = efficacyExperiments?.find(
      (e) => (e as EfficacyExperimentRead).id === id,
    ) as EfficacyExperimentRead;
    if (efficacy_experiment.id === defaultValues?.use_efficacy) {
      const newCompound = {
        ...defaultValues,
        id: compound.id,
        use_efficacy: null,
      };
      reset(newCompound);
      updateCompound({
        id: compound.id,
        compound: newCompound as CompoundRead,
      });
    } else {
      const newCompound = {
        ...defaultValues,
        id: compound.id,
        use_efficacy: efficacy_experiment.id,
      };
      reset(newCompound);
      updateCompound({
        id: compound.id,
        compound: newCompound as CompoundRead,
      });
    }
  };

  const onDeleteExperiment = (id: number) => {
    if (id === defaultValues?.use_efficacy) {
      setIsEditIndex(null);
      const newCompound = {
        ...defaultValues,
        id: compound.id,
        use_efficacy: null,
      };
      reset(newCompound);
      updateCompound({
        id: compound.id,
        compound: newCompound as CompoundRead,
      });
    }
  };

  const molMassUnit = units.find((u) => u.id === compound.molecular_mass_unit);
  const molMassUnits = molMassUnit?.compatible_units.filter((unit) =>
    unit.symbol.endsWith("/mol"),
  );
  const molMassUnitOpt = molMassUnits
    ? molMassUnits.map((unit) => {
      // add (Da) and (kDa) for clarity
      if (unit.symbol === "g/mol") {
        return { value: unit.id, label: `${unit.symbol} (Da)` };
      }
      if (unit.symbol === "kg/mol") {
        return { value: unit.id, label: `${unit.symbol} (kDa)` };
      }
      return { value: unit.id, label: unit.symbol };
    })
    : [];

  const defaultProps = { disabled: isSharedWithMe };

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <Box sx={{ display: "flex", alignItems: "center" }}>
        <TableHeader variant="h4" label="Drug & Target" />
        <HelpButton title="Drug & Target">
          <p>
            Set the physical properties of the drug and its target(s) used
            throughout the project.
          </p>
          <p>
            <strong>Drug Properties:</strong> the molecular mass of the
            compound, used to convert between mass and molar concentrations.
          </p>
          <p>
            <strong>Target Properties:</strong> the molecular mass of each
            target, used for unit conversion in target-mediated drug
            disposition models.
          </p>
        </HelpButton>
      </Box>
      <div
        style={{ display: "flex", paddingTop: "1rem", flexDirection: "column" }}
      >
        <Grid
          container
          size={{
            xl: 12,
          }}
        >
          <Grid
            sx={{ minWidth: FIELD_COLUMN_MIN_WIDTH, paddingRight: "2rem" }}
            size={{
              xl: 3,
              xs: 7,
            }}
          >
            <Typography variant="h6" component="h2" gutterBottom>
              Drug Properties
            </Typography>
            <Stack direction="row" spacing={1}>
              <FloatField
                size="small"
                label={"Molecular Mass"}
                name={"molecular_mass"}
                control={control}
                sx={{ flex: "1" }}
                rules={{ required: true }}
                textFieldProps={defaultProps}
              />
              <SelectField
                size="small"
                label={"Unit"}
                name={"molecular_mass_unit"}
                options={molMassUnitOpt}
                control={control}
                selectProps={defaultProps}
              />
            </Stack>
          </Grid>
        </Grid>
        <Grid
          sx={{ paddingTop: ".5rem" }}
          container
          size={{
            xl: 12,
          }}
        >
          <Grid
            sx={{ minWidth: FIELD_COLUMN_MIN_WIDTH, paddingRight: "2rem" }}
            size={{
              xl: 3,
              xs: 7,
            }}
          >
            <Typography variant="h6" component="h2" gutterBottom>
              Target Properties
            </Typography>
            <Stack direction="column" spacing={2}>
              <Stack direction="row" spacing={2}>
                <FloatField
                  size="small"
                  label={"Molecular Mass"}
                  name={"target_molecular_mass"}
                  control={control}
                  sx={{ flex: "1" }}
                  rules={{ required: true }}
                  textFieldProps={defaultProps}
                />
                <SelectField
                  size="small"
                  label={"Unit"}
                  name={"target_molecular_mass_unit"}
                  options={molMassUnitOpt}
                  control={control}
                  selectProps={defaultProps}
                />
              </Stack>
            </Stack>
            <Typography variant="h6" component="h2" gutterBottom>
              Target 2 Properties
            </Typography>
            <Stack direction="column" spacing={2}>
              <Stack direction="row" spacing={2}>
                <FloatField
                  size="small"
                  label={"Molecular Mass"}
                  name={"target2_molecular_mass"}
                  control={control}
                  sx={{ flex: "1" }}
                  rules={{ required: true }}
                  textFieldProps={defaultProps}
                />
                <SelectField
                  size="small"
                  label={"Unit"}
                  name={"target2_molecular_mass_unit"}
                  options={molMassUnitOpt}
                  control={control}
                  selectProps={defaultProps}
                />
              </Stack>
            </Stack>
          </Grid>
        </Grid>
      </div>
      <Grid
        container
        sx={{ paddingTop: "3rem" }}
        size={{
          xl: 12,
        }}
      >
        <Grid
          size={{
            xl: 4,
            xs: 7,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Typography
              id="efficacy-heading"
              variant="h6"
              component="h2"
            >
              Efficacy-Safety Data
            </Typography>
            <HelpButton title="Efficacy-Safety Data">
              <p>
                C50 and Hill-coefficient values describing the drug&apos;s
                efficacy or safety response. This data can be used to draw
                &quot;Cx&quot; reference lines on concentration plots.
              </p>
            </HelpButton>
            <Tooltip
              arrow
              title={
                isEditIndex !== null
                  ? "Finish editing efficacy-safety data"
                  : ""
              }
            >
              <span>
                <Button
                  size="small"
                  startIcon={<AddCircleOutlineOutlinedIcon />}
                  variant="contained"
                  onClick={addNewEfficacyExperiment}
                  disabled={isSharedWithMe || isEditIndex !== null}
                  sx={{ marginLeft: ".5rem" }}
                >
                  Add new
                </Button>
              </span>
            </Tooltip>
          </Box>
        </Grid>
      </Grid>
      <TableContainer
        sx={{
          width: window.innerWidth > 1300 ? "70%" : "100%",
          maxHeight: getTableHeight({ steps: DOUBLE_TABLE_SECOND_BREAKPOINTS }),
        }}
      >
        <Table stickyHeader aria-labelledby="efficacy-heading">
          <TableHead>
            <TableRow>
              <TableCell>Select</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>C50</TableCell>
              <TableCell>Unit</TableCell>
              <TableCell>Hill-coefficient</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {efficacyExperiments?.map((efficacyExperiment, index) => {
              const experimentId = efficacyExperiment.id;
              const isSelected = isEfficacySelected(experimentId);
              return (
                <EfficacyExperimentForm
                  key={experimentId}
                  efficacyExperiment={efficacyExperiment}
                  project={project}
                  units={units}
                  isSelected={isSelected}
                  isEditing={isEditIndex === index}
                  disabled={isEditIndex !== null && isEditIndex !== index}
                  onSelect={handleSelectEfficacy}
                  onDelete={onDeleteExperiment}
                  onEdit={() => setIsEditIndex(index)}
                  onCancel={() => setIsEditIndex(null)}
                />
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
};

const Drug: FC = () => {
  const projectId = useSelector(
    (state: RootState) => state.main.selectedProject,
  );
  const { data: project, isLoading: isProjectLoading } =
    useProjectRetrieveQuery({ id: projectId || 0 }, { skip: !projectId });
  const { data: compound, isLoading: isCompoundLoading } =
    useCompoundRetrieveQuery(
      { id: project?.compound || 0 },
      { skip: !project?.compound },
    );
  const { data: efficacyExperiments, isLoading: isLoadingEfficacyExperiments } =
    useEfficacyExperimentListQuery(
      {
        compoundId: project?.compound,
      },
      { skip: !project?.compound },
    );
  const units = useUnits();
  const { isLoading: isLoadingUnits } = useUnitListQuery(
    {},
    { skip: !project?.compound },
  );

  if (
    isProjectLoading ||
    isCompoundLoading ||
    isLoadingUnits ||
    isLoadingEfficacyExperiments
  ) {
    return <div>Loading...</div>;
  }

  if (!compound || !project || !units || !efficacyExperiments) {
    return <div>Not found</div>;
  }

  return (
    <Box sx={{ paddingTop: "1rem" }}>
      <DrugForm
        project={project}
        compound={compound}
        units={units}
        efficacyExperiments={efficacyExperiments}
      />
    </Box>
  );
};

export default Drug;
