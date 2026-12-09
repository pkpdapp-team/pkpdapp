import { emptySplitApi as api } from "./emptyApi";
const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
    auceCreate: build.mutation<AuceCreateApiResponse, AuceCreateApiArg>({
      query: () => ({ url: `/api/auce/`, method: "POST" }),
    }),
    biomarkerList: build.query<BiomarkerListApiResponse, BiomarkerListApiArg>({
      query: () => ({ url: `/api/biomarker/` }),
    }),
    biomarkerCreate: build.mutation<
      BiomarkerCreateApiResponse,
      BiomarkerCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/biomarker/`,
        method: "POST",
        body: queryArg.biomarker,
      }),
    }),
    biomarkerRetrieve: build.query<
      BiomarkerRetrieveApiResponse,
      BiomarkerRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/biomarker/${queryArg.id}/` }),
    }),
    biomarkerUpdate: build.mutation<
      BiomarkerUpdateApiResponse,
      BiomarkerUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/biomarker/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.biomarker,
      }),
    }),
    biomarkerPartialUpdate: build.mutation<
      BiomarkerPartialUpdateApiResponse,
      BiomarkerPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/biomarker/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedBiomarker,
      }),
    }),
    biomarkerDestroy: build.mutation<
      BiomarkerDestroyApiResponse,
      BiomarkerDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/biomarker/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    biomarkerTypeList: build.query<
      BiomarkerTypeListApiResponse,
      BiomarkerTypeListApiArg
    >({
      query: (queryArg) => ({
        url: `/api/biomarker_type/`,
        params: {
          dataset_id: queryArg.datasetId,
        },
      }),
    }),
    biomarkerTypeCreate: build.mutation<
      BiomarkerTypeCreateApiResponse,
      BiomarkerTypeCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/biomarker_type/`,
        method: "POST",
        body: queryArg.biomarkerType,
      }),
    }),
    biomarkerTypeRetrieve: build.query<
      BiomarkerTypeRetrieveApiResponse,
      BiomarkerTypeRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/biomarker_type/${queryArg.id}/` }),
    }),
    biomarkerTypeUpdate: build.mutation<
      BiomarkerTypeUpdateApiResponse,
      BiomarkerTypeUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/biomarker_type/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.biomarkerType,
      }),
    }),
    biomarkerTypePartialUpdate: build.mutation<
      BiomarkerTypePartialUpdateApiResponse,
      BiomarkerTypePartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/biomarker_type/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedBiomarkerType,
      }),
    }),
    biomarkerTypeDestroy: build.mutation<
      BiomarkerTypeDestroyApiResponse,
      BiomarkerTypeDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/biomarker_type/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    chatbotCreate: build.mutation<
      ChatbotCreateApiResponse,
      ChatbotCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/chatbot/`,
        method: "POST",
        body: queryArg.chatbotRequest,
      }),
    }),
    combinedModelList: build.query<
      CombinedModelListApiResponse,
      CombinedModelListApiArg
    >({
      query: (queryArg) => ({
        url: `/api/combined_model/`,
        params: {
          project_id: queryArg.projectId,
        },
      }),
    }),
    combinedModelCreate: build.mutation<
      CombinedModelCreateApiResponse,
      CombinedModelCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/combined_model/`,
        method: "POST",
        body: queryArg.combinedModel,
      }),
    }),
    combinedModelRetrieve: build.query<
      CombinedModelRetrieveApiResponse,
      CombinedModelRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/combined_model/${queryArg.id}/` }),
    }),
    combinedModelUpdate: build.mutation<
      CombinedModelUpdateApiResponse,
      CombinedModelUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/combined_model/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.combinedModel,
        params: {
          delete_protocols: queryArg.deleteProtocols,
        },
      }),
    }),
    combinedModelPartialUpdate: build.mutation<
      CombinedModelPartialUpdateApiResponse,
      CombinedModelPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/combined_model/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedCombinedModel,
      }),
    }),
    combinedModelDestroy: build.mutation<
      CombinedModelDestroyApiResponse,
      CombinedModelDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/combined_model/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    combinedModelOptimiseCreate: build.mutation<
      CombinedModelOptimiseCreateApiResponse,
      CombinedModelOptimiseCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/combined_model/${queryArg.id}/optimise`,
        method: "POST",
        body: queryArg.optimise,
      }),
    }),
    combinedModelSetParamsToDefaultsUpdate: build.mutation<
      CombinedModelSetParamsToDefaultsUpdateApiResponse,
      CombinedModelSetParamsToDefaultsUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/combined_model/${queryArg.id}/set_params_to_defaults/`,
        method: "PUT",
        body: queryArg.combinedModel,
      }),
    }),
    combinedModelSimulateCreate: build.mutation<
      CombinedModelSimulateCreateApiResponse,
      CombinedModelSimulateCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/combined_model/${queryArg.id}/simulate`,
        method: "POST",
        body: queryArg.simulate,
      }),
    }),
    compoundList: build.query<CompoundListApiResponse, CompoundListApiArg>({
      query: () => ({ url: `/api/compound/` }),
    }),
    compoundCreate: build.mutation<
      CompoundCreateApiResponse,
      CompoundCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/compound/`,
        method: "POST",
        body: queryArg.compound,
      }),
    }),
    compoundRetrieve: build.query<
      CompoundRetrieveApiResponse,
      CompoundRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/compound/${queryArg.id}/` }),
    }),
    compoundUpdate: build.mutation<
      CompoundUpdateApiResponse,
      CompoundUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/compound/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.compound,
      }),
    }),
    compoundPartialUpdate: build.mutation<
      CompoundPartialUpdateApiResponse,
      CompoundPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/compound/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedCompound,
      }),
    }),
    compoundDestroy: build.mutation<
      CompoundDestroyApiResponse,
      CompoundDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/compound/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    conversationsList: build.query<
      ConversationsListApiResponse,
      ConversationsListApiArg
    >({
      query: (queryArg) => ({
        url: `/api/conversations/`,
        params: {
          project_id: queryArg.projectId,
        },
      }),
    }),
    conversationsCreate: build.mutation<
      ConversationsCreateApiResponse,
      ConversationsCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/conversations/`,
        method: "POST",
        body: queryArg.conversation,
      }),
    }),
    conversationsRetrieve: build.query<
      ConversationsRetrieveApiResponse,
      ConversationsRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/conversations/${queryArg.id}/` }),
    }),
    conversationsDestroy: build.mutation<
      ConversationsDestroyApiResponse,
      ConversationsDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/conversations/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    correlationList: build.query<
      CorrelationListApiResponse,
      CorrelationListApiArg
    >({
      query: (queryArg) => ({
        url: `/api/correlation/`,
        params: {
          dosed_pk_model_id: queryArg.dosedPkModelId,
          project_id: queryArg.projectId,
        },
      }),
    }),
    correlationCreate: build.mutation<
      CorrelationCreateApiResponse,
      CorrelationCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/correlation/`,
        method: "POST",
        body: queryArg.correlation,
      }),
    }),
    correlationRetrieve: build.query<
      CorrelationRetrieveApiResponse,
      CorrelationRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/correlation/${queryArg.id}/` }),
    }),
    correlationUpdate: build.mutation<
      CorrelationUpdateApiResponse,
      CorrelationUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/correlation/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.correlation,
      }),
    }),
    correlationPartialUpdate: build.mutation<
      CorrelationPartialUpdateApiResponse,
      CorrelationPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/correlation/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedCorrelation,
      }),
    }),
    correlationDestroy: build.mutation<
      CorrelationDestroyApiResponse,
      CorrelationDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/correlation/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    covariateList: build.query<CovariateListApiResponse, CovariateListApiArg>({
      query: (queryArg) => ({
        url: `/api/covariate/`,
        params: {
          project_id: queryArg.projectId,
        },
      }),
    }),
    covariateCreate: build.mutation<
      CovariateCreateApiResponse,
      CovariateCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/covariate/`,
        method: "POST",
        body: queryArg.covariate,
      }),
    }),
    covariateRetrieve: build.query<
      CovariateRetrieveApiResponse,
      CovariateRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/covariate/${queryArg.id}/` }),
    }),
    covariateUpdate: build.mutation<
      CovariateUpdateApiResponse,
      CovariateUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/covariate/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.covariate,
      }),
    }),
    covariatePartialUpdate: build.mutation<
      CovariatePartialUpdateApiResponse,
      CovariatePartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/covariate/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedCovariate,
      }),
    }),
    covariateDestroy: build.mutation<
      CovariateDestroyApiResponse,
      CovariateDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/covariate/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    covariatePopulationList: build.query<
      CovariatePopulationListApiResponse,
      CovariatePopulationListApiArg
    >({
      query: (queryArg) => ({
        url: `/api/covariate_population/`,
        params: {
          project_id: queryArg.projectId,
        },
      }),
    }),
    covariatePopulationCreate: build.mutation<
      CovariatePopulationCreateApiResponse,
      CovariatePopulationCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/covariate_population/`,
        method: "POST",
        body: queryArg.covariatePopulation,
      }),
    }),
    covariatePopulationRetrieve: build.query<
      CovariatePopulationRetrieveApiResponse,
      CovariatePopulationRetrieveApiArg
    >({
      query: (queryArg) => ({
        url: `/api/covariate_population/${queryArg.id}/`,
      }),
    }),
    covariatePopulationUpdate: build.mutation<
      CovariatePopulationUpdateApiResponse,
      CovariatePopulationUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/covariate_population/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.covariatePopulation,
      }),
    }),
    covariatePopulationPartialUpdate: build.mutation<
      CovariatePopulationPartialUpdateApiResponse,
      CovariatePopulationPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/covariate_population/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedCovariatePopulation,
      }),
    }),
    covariatePopulationDestroy: build.mutation<
      CovariatePopulationDestroyApiResponse,
      CovariatePopulationDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/covariate_population/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    datasetList: build.query<DatasetListApiResponse, DatasetListApiArg>({
      query: (queryArg) => ({
        url: `/api/dataset/`,
        params: {
          project_id: queryArg.projectId,
        },
      }),
    }),
    datasetCreate: build.mutation<
      DatasetCreateApiResponse,
      DatasetCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/dataset/`,
        method: "POST",
        body: queryArg.dataset,
      }),
    }),
    datasetRetrieve: build.query<
      DatasetRetrieveApiResponse,
      DatasetRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/dataset/${queryArg.id}/` }),
    }),
    datasetUpdate: build.mutation<
      DatasetUpdateApiResponse,
      DatasetUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/dataset/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.dataset,
      }),
    }),
    datasetPartialUpdate: build.mutation<
      DatasetPartialUpdateApiResponse,
      DatasetPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/dataset/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedDataset,
      }),
    }),
    datasetDestroy: build.mutation<
      DatasetDestroyApiResponse,
      DatasetDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/dataset/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    datasetCsvUpdate: build.mutation<
      DatasetCsvUpdateApiResponse,
      DatasetCsvUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/dataset/${queryArg.id}/csv/`,
        method: "PUT",
        body: queryArg.datasetCsv,
      }),
    }),
    documentsList: build.query<DocumentsListApiResponse, DocumentsListApiArg>({
      query: (queryArg) => ({
        url: `/api/documents/`,
        params: {
          project_id: queryArg.projectId,
        },
      }),
    }),
    documentsCreate: build.mutation<
      DocumentsCreateApiResponse,
      DocumentsCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/documents/`,
        method: "POST",
        body: queryArg.document,
      }),
    }),
    documentsRetrieve: build.query<
      DocumentsRetrieveApiResponse,
      DocumentsRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/documents/${queryArg.id}/` }),
    }),
    documentsDestroy: build.mutation<
      DocumentsDestroyApiResponse,
      DocumentsDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/documents/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    documentsDownloadRetrieve: build.query<
      DocumentsDownloadRetrieveApiResponse,
      DocumentsDownloadRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/documents/${queryArg.id}/download/` }),
    }),
    documentsRefreshCreate: build.mutation<
      DocumentsRefreshCreateApiResponse,
      DocumentsRefreshCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/documents/${queryArg.id}/refresh/`,
        method: "POST",
      }),
    }),
    documentsRetryCreate: build.mutation<
      DocumentsRetryCreateApiResponse,
      DocumentsRetryCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/documents/${queryArg.id}/retry/`,
        method: "POST",
      }),
    }),
    doseList: build.query<DoseListApiResponse, DoseListApiArg>({
      query: () => ({ url: `/api/dose/` }),
    }),
    doseCreate: build.mutation<DoseCreateApiResponse, DoseCreateApiArg>({
      query: (queryArg) => ({
        url: `/api/dose/`,
        method: "POST",
        body: queryArg.dose,
      }),
    }),
    doseRetrieve: build.query<DoseRetrieveApiResponse, DoseRetrieveApiArg>({
      query: (queryArg) => ({ url: `/api/dose/${queryArg.id}/` }),
    }),
    doseUpdate: build.mutation<DoseUpdateApiResponse, DoseUpdateApiArg>({
      query: (queryArg) => ({
        url: `/api/dose/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.dose,
      }),
    }),
    dosePartialUpdate: build.mutation<
      DosePartialUpdateApiResponse,
      DosePartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/dose/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedDose,
      }),
    }),
    doseDestroy: build.mutation<DoseDestroyApiResponse, DoseDestroyApiArg>({
      query: (queryArg) => ({
        url: `/api/dose/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    efficacyExperimentList: build.query<
      EfficacyExperimentListApiResponse,
      EfficacyExperimentListApiArg
    >({
      query: (queryArg) => ({
        url: `/api/efficacy_experiment/`,
        params: {
          compound_id: queryArg.compoundId,
        },
      }),
    }),
    efficacyExperimentCreate: build.mutation<
      EfficacyExperimentCreateApiResponse,
      EfficacyExperimentCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/efficacy_experiment/`,
        method: "POST",
        body: queryArg.efficacyExperiment,
      }),
    }),
    efficacyExperimentRetrieve: build.query<
      EfficacyExperimentRetrieveApiResponse,
      EfficacyExperimentRetrieveApiArg
    >({
      query: (queryArg) => ({
        url: `/api/efficacy_experiment/${queryArg.id}/`,
      }),
    }),
    efficacyExperimentUpdate: build.mutation<
      EfficacyExperimentUpdateApiResponse,
      EfficacyExperimentUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/efficacy_experiment/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.efficacyExperiment,
      }),
    }),
    efficacyExperimentPartialUpdate: build.mutation<
      EfficacyExperimentPartialUpdateApiResponse,
      EfficacyExperimentPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/efficacy_experiment/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedEfficacyExperiment,
      }),
    }),
    efficacyExperimentDestroy: build.mutation<
      EfficacyExperimentDestroyApiResponse,
      EfficacyExperimentDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/efficacy_experiment/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    messagesList: build.query<MessagesListApiResponse, MessagesListApiArg>({
      query: (queryArg) => ({
        url: `/api/messages/`,
        params: {
          conversation_id: queryArg.conversationId,
        },
      }),
    }),
    messagesRetrieve: build.query<
      MessagesRetrieveApiResponse,
      MessagesRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/messages/${queryArg.id}/` }),
    }),
    ncaCreate: build.mutation<NcaCreateApiResponse, NcaCreateApiArg>({
      query: () => ({ url: `/api/nca/`, method: "POST" }),
    }),
    pharmacodynamicList: build.query<
      PharmacodynamicListApiResponse,
      PharmacodynamicListApiArg
    >({
      query: () => ({ url: `/api/pharmacodynamic/` }),
    }),
    pharmacodynamicCreate: build.mutation<
      PharmacodynamicCreateApiResponse,
      PharmacodynamicCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/pharmacodynamic/`,
        method: "POST",
        body: queryArg.pharmacodynamic,
      }),
    }),
    pharmacodynamicRetrieve: build.query<
      PharmacodynamicRetrieveApiResponse,
      PharmacodynamicRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/pharmacodynamic/${queryArg.id}/` }),
    }),
    pharmacodynamicUpdate: build.mutation<
      PharmacodynamicUpdateApiResponse,
      PharmacodynamicUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/pharmacodynamic/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.pharmacodynamic,
      }),
    }),
    pharmacodynamicPartialUpdate: build.mutation<
      PharmacodynamicPartialUpdateApiResponse,
      PharmacodynamicPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/pharmacodynamic/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedPharmacodynamic,
      }),
    }),
    pharmacodynamicDestroy: build.mutation<
      PharmacodynamicDestroyApiResponse,
      PharmacodynamicDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/pharmacodynamic/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    pharmacodynamicMmtUpdate: build.mutation<
      PharmacodynamicMmtUpdateApiResponse,
      PharmacodynamicMmtUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/pharmacodynamic/${queryArg.id}/mmt/`,
        method: "PUT",
        body: queryArg.pharmacodynamic,
      }),
    }),
    pharmacodynamicSbmlUpdate: build.mutation<
      PharmacodynamicSbmlUpdateApiResponse,
      PharmacodynamicSbmlUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/pharmacodynamic/${queryArg.id}/sbml/`,
        method: "PUT",
        body: queryArg.pharmacodynamicSbml,
      }),
    }),
    pharmacodynamicSimulateCreate: build.mutation<
      PharmacodynamicSimulateCreateApiResponse,
      PharmacodynamicSimulateCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/pharmacodynamic/${queryArg.id}/simulate`,
        method: "POST",
        body: queryArg.simulate,
      }),
    }),
    pharmacokineticList: build.query<
      PharmacokineticListApiResponse,
      PharmacokineticListApiArg
    >({
      query: () => ({ url: `/api/pharmacokinetic/` }),
    }),
    pharmacokineticCreate: build.mutation<
      PharmacokineticCreateApiResponse,
      PharmacokineticCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/pharmacokinetic/`,
        method: "POST",
        body: queryArg.pharmacokinetic,
      }),
    }),
    pharmacokineticRetrieve: build.query<
      PharmacokineticRetrieveApiResponse,
      PharmacokineticRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/pharmacokinetic/${queryArg.id}/` }),
    }),
    pharmacokineticUpdate: build.mutation<
      PharmacokineticUpdateApiResponse,
      PharmacokineticUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/pharmacokinetic/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.pharmacokinetic,
      }),
    }),
    pharmacokineticPartialUpdate: build.mutation<
      PharmacokineticPartialUpdateApiResponse,
      PharmacokineticPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/pharmacokinetic/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedPharmacokinetic,
      }),
    }),
    pharmacokineticDestroy: build.mutation<
      PharmacokineticDestroyApiResponse,
      PharmacokineticDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/pharmacokinetic/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    projectList: build.query<ProjectListApiResponse, ProjectListApiArg>({
      query: () => ({ url: `/api/project/` }),
    }),
    projectCreate: build.mutation<
      ProjectCreateApiResponse,
      ProjectCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/project/`,
        method: "POST",
        body: queryArg.project,
      }),
    }),
    projectRetrieve: build.query<
      ProjectRetrieveApiResponse,
      ProjectRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/project/${queryArg.id}/` }),
    }),
    projectUpdate: build.mutation<
      ProjectUpdateApiResponse,
      ProjectUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/project/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.project,
      }),
    }),
    projectPartialUpdate: build.mutation<
      ProjectPartialUpdateApiResponse,
      ProjectPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/project/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedProject,
      }),
    }),
    projectDestroy: build.mutation<
      ProjectDestroyApiResponse,
      ProjectDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/project/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    projectCopyUpdate: build.mutation<
      ProjectCopyUpdateApiResponse,
      ProjectCopyUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/project/${queryArg.id}/copy/`,
        method: "PUT",
        body: queryArg.project,
      }),
    }),
    projectMonolixUpdate: build.mutation<
      ProjectMonolixUpdateApiResponse,
      ProjectMonolixUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/project/${queryArg.id}/monolix/`,
        method: "PUT",
        body: queryArg.monolix,
      }),
    }),
    projectAccessList: build.query<
      ProjectAccessListApiResponse,
      ProjectAccessListApiArg
    >({
      query: () => ({ url: `/api/project_access/` }),
    }),
    projectAccessCreate: build.mutation<
      ProjectAccessCreateApiResponse,
      ProjectAccessCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/project_access/`,
        method: "POST",
        body: queryArg.projectAccess,
      }),
    }),
    projectAccessRetrieve: build.query<
      ProjectAccessRetrieveApiResponse,
      ProjectAccessRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/project_access/${queryArg.id}/` }),
    }),
    projectAccessUpdate: build.mutation<
      ProjectAccessUpdateApiResponse,
      ProjectAccessUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/project_access/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.projectAccess,
      }),
    }),
    projectAccessPartialUpdate: build.mutation<
      ProjectAccessPartialUpdateApiResponse,
      ProjectAccessPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/project_access/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedProjectAccess,
      }),
    }),
    projectAccessDestroy: build.mutation<
      ProjectAccessDestroyApiResponse,
      ProjectAccessDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/project_access/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    protocolList: build.query<ProtocolListApiResponse, ProtocolListApiArg>({
      query: (queryArg) => ({
        url: `/api/protocol/`,
        params: {
          dataset_id: queryArg.datasetId,
          project_id: queryArg.projectId,
        },
      }),
    }),
    protocolCreate: build.mutation<
      ProtocolCreateApiResponse,
      ProtocolCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/protocol/`,
        method: "POST",
        body: queryArg.protocol,
      }),
    }),
    protocolRetrieve: build.query<
      ProtocolRetrieveApiResponse,
      ProtocolRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/protocol/${queryArg.id}/` }),
    }),
    protocolUpdate: build.mutation<
      ProtocolUpdateApiResponse,
      ProtocolUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/protocol/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.protocol,
      }),
    }),
    protocolPartialUpdate: build.mutation<
      ProtocolPartialUpdateApiResponse,
      ProtocolPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/protocol/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedProtocol,
      }),
    }),
    protocolDestroy: build.mutation<
      ProtocolDestroyApiResponse,
      ProtocolDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/protocol/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    resultsTableList: build.query<
      ResultsTableListApiResponse,
      ResultsTableListApiArg
    >({
      query: (queryArg) => ({
        url: `/api/results_table/`,
        params: {
          project_id: queryArg.projectId,
        },
      }),
    }),
    resultsTableCreate: build.mutation<
      ResultsTableCreateApiResponse,
      ResultsTableCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/results_table/`,
        method: "POST",
        body: queryArg.resultsTable,
      }),
    }),
    resultsTableRetrieve: build.query<
      ResultsTableRetrieveApiResponse,
      ResultsTableRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/results_table/${queryArg.id}/` }),
    }),
    resultsTableUpdate: build.mutation<
      ResultsTableUpdateApiResponse,
      ResultsTableUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/results_table/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.resultsTable,
      }),
    }),
    resultsTablePartialUpdate: build.mutation<
      ResultsTablePartialUpdateApiResponse,
      ResultsTablePartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/results_table/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedResultsTable,
      }),
    }),
    resultsTableDestroy: build.mutation<
      ResultsTableDestroyApiResponse,
      ResultsTableDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/results_table/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    sessionRetrieve: build.query<
      SessionRetrieveApiResponse,
      SessionRetrieveApiArg
    >({
      query: () => ({ url: `/api/session/` }),
    }),
    simulationList: build.query<
      SimulationListApiResponse,
      SimulationListApiArg
    >({
      query: (queryArg) => ({
        url: `/api/simulation/`,
        params: {
          project_id: queryArg.projectId,
        },
      }),
    }),
    simulationCreate: build.mutation<
      SimulationCreateApiResponse,
      SimulationCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/simulation/`,
        method: "POST",
        body: queryArg.simulation,
      }),
    }),
    simulationRetrieve: build.query<
      SimulationRetrieveApiResponse,
      SimulationRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/simulation/${queryArg.id}/` }),
    }),
    simulationUpdate: build.mutation<
      SimulationUpdateApiResponse,
      SimulationUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/simulation/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.simulation,
      }),
    }),
    simulationPartialUpdate: build.mutation<
      SimulationPartialUpdateApiResponse,
      SimulationPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/simulation/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedSimulation,
      }),
    }),
    simulationDestroy: build.mutation<
      SimulationDestroyApiResponse,
      SimulationDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/simulation/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    subjectList: build.query<SubjectListApiResponse, SubjectListApiArg>({
      query: (queryArg) => ({
        url: `/api/subject/`,
        params: {
          dataset_id: queryArg.datasetId,
          project_id: queryArg.projectId,
        },
      }),
    }),
    subjectCreate: build.mutation<
      SubjectCreateApiResponse,
      SubjectCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/subject/`,
        method: "POST",
        body: queryArg.subject,
      }),
    }),
    subjectRetrieve: build.query<
      SubjectRetrieveApiResponse,
      SubjectRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/subject/${queryArg.id}/` }),
    }),
    subjectUpdate: build.mutation<
      SubjectUpdateApiResponse,
      SubjectUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/subject/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.subject,
      }),
    }),
    subjectPartialUpdate: build.mutation<
      SubjectPartialUpdateApiResponse,
      SubjectPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/subject/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedSubject,
      }),
    }),
    subjectDestroy: build.mutation<
      SubjectDestroyApiResponse,
      SubjectDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/subject/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    subjectGroupList: build.query<
      SubjectGroupListApiResponse,
      SubjectGroupListApiArg
    >({
      query: (queryArg) => ({
        url: `/api/subject_group/`,
        params: {
          dataset_id: queryArg.datasetId,
          project_id: queryArg.projectId,
        },
      }),
    }),
    subjectGroupCreate: build.mutation<
      SubjectGroupCreateApiResponse,
      SubjectGroupCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/subject_group/`,
        method: "POST",
        body: queryArg.subjectGroup,
      }),
    }),
    subjectGroupRetrieve: build.query<
      SubjectGroupRetrieveApiResponse,
      SubjectGroupRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/subject_group/${queryArg.id}/` }),
    }),
    subjectGroupUpdate: build.mutation<
      SubjectGroupUpdateApiResponse,
      SubjectGroupUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/subject_group/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.subjectGroup,
      }),
    }),
    subjectGroupPartialUpdate: build.mutation<
      SubjectGroupPartialUpdateApiResponse,
      SubjectGroupPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/subject_group/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedSubjectGroup,
      }),
    }),
    subjectGroupDestroy: build.mutation<
      SubjectGroupDestroyApiResponse,
      SubjectGroupDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/subject_group/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    tagList: build.query<TagListApiResponse, TagListApiArg>({
      query: () => ({ url: `/api/tag/` }),
    }),
    tagCreate: build.mutation<TagCreateApiResponse, TagCreateApiArg>({
      query: (queryArg) => ({
        url: `/api/tag/`,
        method: "POST",
        body: queryArg.tag,
      }),
    }),
    tagRetrieve: build.query<TagRetrieveApiResponse, TagRetrieveApiArg>({
      query: (queryArg) => ({ url: `/api/tag/${queryArg.id}/` }),
    }),
    tagUpdate: build.mutation<TagUpdateApiResponse, TagUpdateApiArg>({
      query: (queryArg) => ({
        url: `/api/tag/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.tag,
      }),
    }),
    tagPartialUpdate: build.mutation<
      TagPartialUpdateApiResponse,
      TagPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/tag/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedTag,
      }),
    }),
    tagDestroy: build.mutation<TagDestroyApiResponse, TagDestroyApiArg>({
      query: (queryArg) => ({
        url: `/api/tag/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    unitList: build.query<UnitListApiResponse, UnitListApiArg>({
      query: (queryArg) => ({
        url: `/api/unit/`,
        params: {
          ordering: queryArg.ordering,
        },
      }),
    }),
    unitCreate: build.mutation<UnitCreateApiResponse, UnitCreateApiArg>({
      query: (queryArg) => ({
        url: `/api/unit/`,
        method: "POST",
        body: queryArg.unit,
      }),
    }),
    unitRetrieve: build.query<UnitRetrieveApiResponse, UnitRetrieveApiArg>({
      query: (queryArg) => ({ url: `/api/unit/${queryArg.id}/` }),
    }),
    unitUpdate: build.mutation<UnitUpdateApiResponse, UnitUpdateApiArg>({
      query: (queryArg) => ({
        url: `/api/unit/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.unit,
      }),
    }),
    unitPartialUpdate: build.mutation<
      UnitPartialUpdateApiResponse,
      UnitPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/unit/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedUnit,
      }),
    }),
    unitDestroy: build.mutation<UnitDestroyApiResponse, UnitDestroyApiArg>({
      query: (queryArg) => ({
        url: `/api/unit/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    userList: build.query<UserListApiResponse, UserListApiArg>({
      query: () => ({ url: `/api/user/` }),
    }),
    userCreate: build.mutation<UserCreateApiResponse, UserCreateApiArg>({
      query: (queryArg) => ({
        url: `/api/user/`,
        method: "POST",
        body: queryArg.user,
      }),
    }),
    userRetrieve: build.query<UserRetrieveApiResponse, UserRetrieveApiArg>({
      query: (queryArg) => ({ url: `/api/user/${queryArg.id}/` }),
    }),
    userUpdate: build.mutation<UserUpdateApiResponse, UserUpdateApiArg>({
      query: (queryArg) => ({
        url: `/api/user/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.user,
      }),
    }),
    userPartialUpdate: build.mutation<
      UserPartialUpdateApiResponse,
      UserPartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/user/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedUser,
      }),
    }),
    userDestroy: build.mutation<UserDestroyApiResponse, UserDestroyApiArg>({
      query: (queryArg) => ({
        url: `/api/user/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    userPlaceholderCreate: build.mutation<
      UserPlaceholderCreateApiResponse,
      UserPlaceholderCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/user/placeholder/`,
        method: "POST",
        body: queryArg.placeholderRequest,
      }),
    }),
    userSearch: build.query<UserSearchApiResponse, UserSearchApiArg>({
      query: (queryArg) => ({
        url: `/api/user/search/`,
        params: {
          q: queryArg.q,
        },
      }),
    }),
    variableList: build.query<VariableListApiResponse, VariableListApiArg>({
      query: (queryArg) => ({
        url: `/api/variable/`,
        params: {
          dosed_pk_model_id: queryArg.dosedPkModelId,
          pd_model_id: queryArg.pdModelId,
          project_id: queryArg.projectId,
        },
      }),
    }),
    variableCreate: build.mutation<
      VariableCreateApiResponse,
      VariableCreateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/variable/`,
        method: "POST",
        body: queryArg.variable,
      }),
    }),
    variableRetrieve: build.query<
      VariableRetrieveApiResponse,
      VariableRetrieveApiArg
    >({
      query: (queryArg) => ({ url: `/api/variable/${queryArg.id}/` }),
    }),
    variableUpdate: build.mutation<
      VariableUpdateApiResponse,
      VariableUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/variable/${queryArg.id}/`,
        method: "PUT",
        body: queryArg.variable,
      }),
    }),
    variablePartialUpdate: build.mutation<
      VariablePartialUpdateApiResponse,
      VariablePartialUpdateApiArg
    >({
      query: (queryArg) => ({
        url: `/api/variable/${queryArg.id}/`,
        method: "PATCH",
        body: queryArg.patchedVariable,
      }),
    }),
    variableDestroy: build.mutation<
      VariableDestroyApiResponse,
      VariableDestroyApiArg
    >({
      query: (queryArg) => ({
        url: `/api/variable/${queryArg.id}/`,
        method: "DELETE",
      }),
    }),
    whoamiRetrieve: build.query<
      WhoamiRetrieveApiResponse,
      WhoamiRetrieveApiArg
    >({
      query: () => ({ url: `/api/whoami/` }),
    }),
  }),
  overrideExisting: false,
});
export { injectedRtkApi as backendApi };
export type AuceCreateApiResponse = unknown;
export type AuceCreateApiArg = void;
export type BiomarkerListApiResponse = /** status 200  */ BiomarkerRead[];
export type BiomarkerListApiArg = void;
export type BiomarkerCreateApiResponse = /** status 201  */ BiomarkerRead;
export type BiomarkerCreateApiArg = {
  biomarker: Biomarker;
};
export type BiomarkerRetrieveApiResponse = /** status 200  */ BiomarkerRead;
export type BiomarkerRetrieveApiArg = {
  /** A unique integer value identifying this biomarker. */
  id: number;
};
export type BiomarkerUpdateApiResponse = /** status 200  */ BiomarkerRead;
export type BiomarkerUpdateApiArg = {
  /** A unique integer value identifying this biomarker. */
  id: number;
  biomarker: Biomarker;
};
export type BiomarkerPartialUpdateApiResponse =
  /** status 200  */ BiomarkerRead;
export type BiomarkerPartialUpdateApiArg = {
  /** A unique integer value identifying this biomarker. */
  id: number;
  patchedBiomarker: PatchedBiomarker;
};
export type BiomarkerDestroyApiResponse = unknown;
export type BiomarkerDestroyApiArg = {
  /** A unique integer value identifying this biomarker. */
  id: number;
};
export type BiomarkerTypeListApiResponse =
  /** status 200  */ BiomarkerTypeRead[];
export type BiomarkerTypeListApiArg = {
  /** Filter results by dataset ID */
  datasetId?: number;
};
export type BiomarkerTypeCreateApiResponse =
  /** status 201  */ BiomarkerTypeRead;
export type BiomarkerTypeCreateApiArg = {
  biomarkerType: BiomarkerType;
};
export type BiomarkerTypeRetrieveApiResponse =
  /** status 200  */ BiomarkerTypeRead;
export type BiomarkerTypeRetrieveApiArg = {
  /** A unique integer value identifying this biomarker type. */
  id: number;
};
export type BiomarkerTypeUpdateApiResponse =
  /** status 200  */ BiomarkerTypeRead;
export type BiomarkerTypeUpdateApiArg = {
  /** A unique integer value identifying this biomarker type. */
  id: number;
  biomarkerType: BiomarkerType;
};
export type BiomarkerTypePartialUpdateApiResponse =
  /** status 200  */ BiomarkerTypeRead;
export type BiomarkerTypePartialUpdateApiArg = {
  /** A unique integer value identifying this biomarker type. */
  id: number;
  patchedBiomarkerType: PatchedBiomarkerType;
};
export type BiomarkerTypeDestroyApiResponse = unknown;
export type BiomarkerTypeDestroyApiArg = {
  /** A unique integer value identifying this biomarker type. */
  id: number;
};
export type ChatbotCreateApiResponse = /** status 200  */ string;
export type ChatbotCreateApiArg = {
  chatbotRequest: ChatbotRequest;
};
export type CombinedModelListApiResponse =
  /** status 200  */ CombinedModelRead[];
export type CombinedModelListApiArg = {
  /** Filter results by project ID */
  projectId?: number;
};
export type CombinedModelCreateApiResponse =
  /** status 201  */ CombinedModelRead;
export type CombinedModelCreateApiArg = {
  combinedModel: CombinedModel;
};
export type CombinedModelRetrieveApiResponse =
  /** status 200  */ CombinedModelRead;
export type CombinedModelRetrieveApiArg = {
  /** A unique integer value identifying this combined model. */
  id: number;
};
export type CombinedModelUpdateApiResponse =
  /** status 200  */ CombinedModelRead;
export type CombinedModelUpdateApiArg = {
  /** Delete linked protocols and dosing variables. */
  deleteProtocols?: boolean;
  /** A unique integer value identifying this combined model. */
  id: number;
  combinedModel: CombinedModel;
};
export type CombinedModelPartialUpdateApiResponse =
  /** status 200  */ CombinedModelRead;
export type CombinedModelPartialUpdateApiArg = {
  /** A unique integer value identifying this combined model. */
  id: number;
  patchedCombinedModel: PatchedCombinedModel;
};
export type CombinedModelDestroyApiResponse = unknown;
export type CombinedModelDestroyApiArg = {
  /** A unique integer value identifying this combined model. */
  id: number;
};
export type CombinedModelOptimiseCreateApiResponse =
  /** status 200  */ OptimiseResponse;
export type CombinedModelOptimiseCreateApiArg = {
  id: number;
  optimise: Optimise;
};
export type CombinedModelSetParamsToDefaultsUpdateApiResponse =
  /** status 200  */ CombinedModelRead;
export type CombinedModelSetParamsToDefaultsUpdateApiArg = {
  /** A unique integer value identifying this combined model. */
  id: number;
  combinedModel: CombinedModel;
};
export type CombinedModelSimulateCreateApiResponse =
  /** status 200  */ SimulateResponse[];
export type CombinedModelSimulateCreateApiArg = {
  id: number;
  simulate: Simulate;
};
export type CompoundListApiResponse = /** status 200  */ CompoundRead[];
export type CompoundListApiArg = void;
export type CompoundCreateApiResponse = /** status 201  */ CompoundRead;
export type CompoundCreateApiArg = {
  compound: Compound;
};
export type CompoundRetrieveApiResponse = /** status 200  */ CompoundRead;
export type CompoundRetrieveApiArg = {
  /** A unique integer value identifying this compound. */
  id: number;
};
export type CompoundUpdateApiResponse = /** status 200  */ CompoundRead;
export type CompoundUpdateApiArg = {
  /** A unique integer value identifying this compound. */
  id: number;
  compound: Compound;
};
export type CompoundPartialUpdateApiResponse = /** status 200  */ CompoundRead;
export type CompoundPartialUpdateApiArg = {
  /** A unique integer value identifying this compound. */
  id: number;
  patchedCompound: PatchedCompound;
};
export type CompoundDestroyApiResponse = unknown;
export type CompoundDestroyApiArg = {
  /** A unique integer value identifying this compound. */
  id: number;
};
export type ConversationsListApiResponse =
  /** status 200  */ ConversationRead[];
export type ConversationsListApiArg = {
  /** Filter conversations by project ID */
  projectId?: number;
};
export type ConversationsCreateApiResponse =
  /** status 201  */ ConversationRead;
export type ConversationsCreateApiArg = {
  conversation: Conversation;
};
export type ConversationsRetrieveApiResponse =
  /** status 200  */ ConversationRead;
export type ConversationsRetrieveApiArg = {
  /** A unique integer value identifying this conversation. */
  id: number;
};
export type ConversationsDestroyApiResponse = unknown;
export type ConversationsDestroyApiArg = {
  /** A unique integer value identifying this conversation. */
  id: number;
};
export type CorrelationListApiResponse = /** status 200  */ CorrelationRead[];
export type CorrelationListApiArg = {
  /** Filter results by dosed_pk_model ID */
  dosedPkModelId?: number;
  /** Filter results by project ID */
  projectId?: number;
};
export type CorrelationCreateApiResponse = /** status 201  */ CorrelationRead;
export type CorrelationCreateApiArg = {
  correlation: Correlation;
};
export type CorrelationRetrieveApiResponse = /** status 200  */ CorrelationRead;
export type CorrelationRetrieveApiArg = {
  /** A unique integer value identifying this correlation. */
  id: number;
};
export type CorrelationUpdateApiResponse = /** status 200  */ CorrelationRead;
export type CorrelationUpdateApiArg = {
  /** A unique integer value identifying this correlation. */
  id: number;
  correlation: Correlation;
};
export type CorrelationPartialUpdateApiResponse =
  /** status 200  */ CorrelationRead;
export type CorrelationPartialUpdateApiArg = {
  /** A unique integer value identifying this correlation. */
  id: number;
  patchedCorrelation: PatchedCorrelation;
};
export type CorrelationDestroyApiResponse = unknown;
export type CorrelationDestroyApiArg = {
  /** A unique integer value identifying this correlation. */
  id: number;
};
export type CovariateListApiResponse = /** status 200  */ CovariateRead[];
export type CovariateListApiArg = {
  /** Filter results by project ID */
  projectId?: number;
};
export type CovariateCreateApiResponse = /** status 201  */ CovariateRead;
export type CovariateCreateApiArg = {
  covariate: Covariate;
};
export type CovariateRetrieveApiResponse = /** status 200  */ CovariateRead;
export type CovariateRetrieveApiArg = {
  /** A unique integer value identifying this covariate. */
  id: number;
};
export type CovariateUpdateApiResponse = /** status 200  */ CovariateRead;
export type CovariateUpdateApiArg = {
  /** A unique integer value identifying this covariate. */
  id: number;
  covariate: Covariate;
};
export type CovariatePartialUpdateApiResponse =
  /** status 200  */ CovariateRead;
export type CovariatePartialUpdateApiArg = {
  /** A unique integer value identifying this covariate. */
  id: number;
  patchedCovariate: PatchedCovariate;
};
export type CovariateDestroyApiResponse = unknown;
export type CovariateDestroyApiArg = {
  /** A unique integer value identifying this covariate. */
  id: number;
};
export type CovariatePopulationListApiResponse =
  /** status 200  */ CovariatePopulationRead[];
export type CovariatePopulationListApiArg = {
  /** Filter results by project ID */
  projectId?: number;
};
export type CovariatePopulationCreateApiResponse =
  /** status 201  */ CovariatePopulationRead;
export type CovariatePopulationCreateApiArg = {
  covariatePopulation: CovariatePopulation;
};
export type CovariatePopulationRetrieveApiResponse =
  /** status 200  */ CovariatePopulationRead;
export type CovariatePopulationRetrieveApiArg = {
  /** A unique integer value identifying this covariate population. */
  id: number;
};
export type CovariatePopulationUpdateApiResponse =
  /** status 200  */ CovariatePopulationRead;
export type CovariatePopulationUpdateApiArg = {
  /** A unique integer value identifying this covariate population. */
  id: number;
  covariatePopulation: CovariatePopulation;
};
export type CovariatePopulationPartialUpdateApiResponse =
  /** status 200  */ CovariatePopulationRead;
export type CovariatePopulationPartialUpdateApiArg = {
  /** A unique integer value identifying this covariate population. */
  id: number;
  patchedCovariatePopulation: PatchedCovariatePopulation;
};
export type CovariatePopulationDestroyApiResponse = unknown;
export type CovariatePopulationDestroyApiArg = {
  /** A unique integer value identifying this covariate population. */
  id: number;
};
export type DatasetListApiResponse = /** status 200  */ DatasetRead[];
export type DatasetListApiArg = {
  /** Filter results by project ID */
  projectId?: number;
};
export type DatasetCreateApiResponse = /** status 201  */ DatasetRead;
export type DatasetCreateApiArg = {
  dataset: DatasetWrite;
};
export type DatasetRetrieveApiResponse = /** status 200  */ DatasetRead;
export type DatasetRetrieveApiArg = {
  /** A unique integer value identifying this dataset. */
  id: number;
};
export type DatasetUpdateApiResponse = /** status 200  */ DatasetRead;
export type DatasetUpdateApiArg = {
  /** A unique integer value identifying this dataset. */
  id: number;
  dataset: DatasetWrite;
};
export type DatasetPartialUpdateApiResponse = /** status 200  */ DatasetRead;
export type DatasetPartialUpdateApiArg = {
  /** A unique integer value identifying this dataset. */
  id: number;
  patchedDataset: PatchedDatasetWrite;
};
export type DatasetDestroyApiResponse = unknown;
export type DatasetDestroyApiArg = {
  /** A unique integer value identifying this dataset. */
  id: number;
};
export type DatasetCsvUpdateApiResponse = /** status 200  */ DatasetCsv;
export type DatasetCsvUpdateApiArg = {
  /** A unique integer value identifying this dataset. */
  id: number;
  datasetCsv: DatasetCsv;
};
export type DocumentsListApiResponse = /** status 200  */ DocumentRead[];
export type DocumentsListApiArg = {
  /** Filter documents by project ID */
  projectId?: number;
};
export type DocumentsCreateApiResponse = /** status 201  */ DocumentRead;
export type DocumentsCreateApiArg = {
  document: DocumentWrite;
};
export type DocumentsRetrieveApiResponse = /** status 200  */ DocumentRead;
export type DocumentsRetrieveApiArg = {
  id: string;
};
export type DocumentsDestroyApiResponse = unknown;
export type DocumentsDestroyApiArg = {
  id: string;
};
export type DocumentsDownloadRetrieveApiResponse =
  /** status 200  */ DocumentRead;
export type DocumentsDownloadRetrieveApiArg = {
  id: string;
};
export type DocumentsRefreshCreateApiResponse = /** status 200  */ DocumentRead;
export type DocumentsRefreshCreateApiArg = {
  id: string;
};
export type DocumentsRetryCreateApiResponse = /** status 200  */ DocumentRead;
export type DocumentsRetryCreateApiArg = {
  id: string;
};
export type DoseListApiResponse = /** status 200  */ DoseRead[];
export type DoseListApiArg = void;
export type DoseCreateApiResponse = /** status 201  */ DoseRead;
export type DoseCreateApiArg = {
  dose: Dose;
};
export type DoseRetrieveApiResponse = /** status 200  */ DoseRead;
export type DoseRetrieveApiArg = {
  /** A unique integer value identifying this dose. */
  id: number;
};
export type DoseUpdateApiResponse = /** status 200  */ DoseRead;
export type DoseUpdateApiArg = {
  /** A unique integer value identifying this dose. */
  id: number;
  dose: Dose;
};
export type DosePartialUpdateApiResponse = /** status 200  */ DoseRead;
export type DosePartialUpdateApiArg = {
  /** A unique integer value identifying this dose. */
  id: number;
  patchedDose: PatchedDose;
};
export type DoseDestroyApiResponse = unknown;
export type DoseDestroyApiArg = {
  /** A unique integer value identifying this dose. */
  id: number;
};
export type EfficacyExperimentListApiResponse =
  /** status 200  */ EfficacyExperimentRead[];
export type EfficacyExperimentListApiArg = {
  /** Filter results by compound ID */
  compoundId?: number;
};
export type EfficacyExperimentCreateApiResponse =
  /** status 201  */ EfficacyExperimentRead;
export type EfficacyExperimentCreateApiArg = {
  efficacyExperiment: EfficacyExperiment;
};
export type EfficacyExperimentRetrieveApiResponse =
  /** status 200  */ EfficacyExperimentRead;
export type EfficacyExperimentRetrieveApiArg = {
  /** A unique integer value identifying this efficacy experiment. */
  id: number;
};
export type EfficacyExperimentUpdateApiResponse =
  /** status 200  */ EfficacyExperimentRead;
export type EfficacyExperimentUpdateApiArg = {
  /** A unique integer value identifying this efficacy experiment. */
  id: number;
  efficacyExperiment: EfficacyExperiment;
};
export type EfficacyExperimentPartialUpdateApiResponse =
  /** status 200  */ EfficacyExperimentRead;
export type EfficacyExperimentPartialUpdateApiArg = {
  /** A unique integer value identifying this efficacy experiment. */
  id: number;
  patchedEfficacyExperiment: PatchedEfficacyExperiment;
};
export type EfficacyExperimentDestroyApiResponse = unknown;
export type EfficacyExperimentDestroyApiArg = {
  /** A unique integer value identifying this efficacy experiment. */
  id: number;
};
export type MessagesListApiResponse = /** status 200  */ MessageRead[];
export type MessagesListApiArg = {
  /** Filter messages by conversation ID */
  conversationId: number;
};
export type MessagesRetrieveApiResponse = /** status 200  */ MessageRead;
export type MessagesRetrieveApiArg = {
  /** A unique integer value identifying this message. */
  id: number;
};
export type NcaCreateApiResponse = unknown;
export type NcaCreateApiArg = void;
export type PharmacodynamicListApiResponse =
  /** status 200  */ PharmacodynamicRead[];
export type PharmacodynamicListApiArg = void;
export type PharmacodynamicCreateApiResponse =
  /** status 201  */ PharmacodynamicRead;
export type PharmacodynamicCreateApiArg = {
  pharmacodynamic: Pharmacodynamic;
};
export type PharmacodynamicRetrieveApiResponse =
  /** status 200  */ PharmacodynamicRead;
export type PharmacodynamicRetrieveApiArg = {
  /** A unique integer value identifying this pharmacodynamic model. */
  id: number;
};
export type PharmacodynamicUpdateApiResponse =
  /** status 200  */ PharmacodynamicRead;
export type PharmacodynamicUpdateApiArg = {
  /** A unique integer value identifying this pharmacodynamic model. */
  id: number;
  pharmacodynamic: Pharmacodynamic;
};
export type PharmacodynamicPartialUpdateApiResponse =
  /** status 200  */ PharmacodynamicRead;
export type PharmacodynamicPartialUpdateApiArg = {
  /** A unique integer value identifying this pharmacodynamic model. */
  id: number;
  patchedPharmacodynamic: PatchedPharmacodynamic;
};
export type PharmacodynamicDestroyApiResponse = unknown;
export type PharmacodynamicDestroyApiArg = {
  /** A unique integer value identifying this pharmacodynamic model. */
  id: number;
};
export type PharmacodynamicMmtUpdateApiResponse =
  /** status 200  */ PharmacodynamicRead;
export type PharmacodynamicMmtUpdateApiArg = {
  /** A unique integer value identifying this pharmacodynamic model. */
  id: number;
  pharmacodynamic: Pharmacodynamic;
};
export type PharmacodynamicSbmlUpdateApiResponse =
  /** status 200  */ PharmacodynamicSbml;
export type PharmacodynamicSbmlUpdateApiArg = {
  /** A unique integer value identifying this pharmacodynamic model. */
  id: number;
  pharmacodynamicSbml: PharmacodynamicSbmlWrite;
};
export type PharmacodynamicSimulateCreateApiResponse =
  /** status 200  */ SimulateResponse[];
export type PharmacodynamicSimulateCreateApiArg = {
  id: number;
  simulate: Simulate;
};
export type PharmacokineticListApiResponse =
  /** status 200  */ PharmacokineticRead[];
export type PharmacokineticListApiArg = void;
export type PharmacokineticCreateApiResponse =
  /** status 201  */ PharmacokineticRead;
export type PharmacokineticCreateApiArg = {
  pharmacokinetic: Pharmacokinetic;
};
export type PharmacokineticRetrieveApiResponse =
  /** status 200  */ PharmacokineticRead;
export type PharmacokineticRetrieveApiArg = {
  /** A unique integer value identifying this pharmacokinetic model. */
  id: number;
};
export type PharmacokineticUpdateApiResponse =
  /** status 200  */ PharmacokineticRead;
export type PharmacokineticUpdateApiArg = {
  /** A unique integer value identifying this pharmacokinetic model. */
  id: number;
  pharmacokinetic: Pharmacokinetic;
};
export type PharmacokineticPartialUpdateApiResponse =
  /** status 200  */ PharmacokineticRead;
export type PharmacokineticPartialUpdateApiArg = {
  /** A unique integer value identifying this pharmacokinetic model. */
  id: number;
  patchedPharmacokinetic: PatchedPharmacokinetic;
};
export type PharmacokineticDestroyApiResponse = unknown;
export type PharmacokineticDestroyApiArg = {
  /** A unique integer value identifying this pharmacokinetic model. */
  id: number;
};
export type ProjectListApiResponse = /** status 200  */ ProjectRead[];
export type ProjectListApiArg = void;
export type ProjectCreateApiResponse = /** status 201  */ ProjectRead;
export type ProjectCreateApiArg = {
  project: Project;
};
export type ProjectRetrieveApiResponse = /** status 200  */ ProjectRead;
export type ProjectRetrieveApiArg = {
  /** A unique integer value identifying this project. */
  id: number;
};
export type ProjectUpdateApiResponse = /** status 200  */ ProjectRead;
export type ProjectUpdateApiArg = {
  /** A unique integer value identifying this project. */
  id: number;
  project: Project;
};
export type ProjectPartialUpdateApiResponse = /** status 200  */ ProjectRead;
export type ProjectPartialUpdateApiArg = {
  /** A unique integer value identifying this project. */
  id: number;
  patchedProject: PatchedProject;
};
export type ProjectDestroyApiResponse = unknown;
export type ProjectDestroyApiArg = {
  /** A unique integer value identifying this project. */
  id: number;
};
export type ProjectCopyUpdateApiResponse = /** status 200  */ ProjectRead;
export type ProjectCopyUpdateApiArg = {
  /** A unique integer value identifying this project. */
  id: number;
  project: Project;
};
export type ProjectMonolixUpdateApiResponse = /** status 200  */ MonolixRead;
export type ProjectMonolixUpdateApiArg = {
  /** A unique integer value identifying this project. */
  id: number;
  monolix: MonolixWrite;
};
export type ProjectAccessListApiResponse =
  /** status 200  */ ProjectAccessRead[];
export type ProjectAccessListApiArg = void;
export type ProjectAccessCreateApiResponse =
  /** status 201  */ ProjectAccessRead;
export type ProjectAccessCreateApiArg = {
  projectAccess: ProjectAccess;
};
export type ProjectAccessRetrieveApiResponse =
  /** status 200  */ ProjectAccessRead;
export type ProjectAccessRetrieveApiArg = {
  /** A unique integer value identifying this project access. */
  id: number;
};
export type ProjectAccessUpdateApiResponse =
  /** status 200  */ ProjectAccessRead;
export type ProjectAccessUpdateApiArg = {
  /** A unique integer value identifying this project access. */
  id: number;
  projectAccess: ProjectAccess;
};
export type ProjectAccessPartialUpdateApiResponse =
  /** status 200  */ ProjectAccessRead;
export type ProjectAccessPartialUpdateApiArg = {
  /** A unique integer value identifying this project access. */
  id: number;
  patchedProjectAccess: PatchedProjectAccess;
};
export type ProjectAccessDestroyApiResponse = unknown;
export type ProjectAccessDestroyApiArg = {
  /** A unique integer value identifying this project access. */
  id: number;
};
export type ProtocolListApiResponse = /** status 200  */ ProtocolRead[];
export type ProtocolListApiArg = {
  /** Filter results by dataset ID */
  datasetId?: number;
  /** Filter results by project ID */
  projectId?: number;
};
export type ProtocolCreateApiResponse = /** status 201  */ ProtocolRead;
export type ProtocolCreateApiArg = {
  protocol: Protocol;
};
export type ProtocolRetrieveApiResponse = /** status 200  */ ProtocolRead;
export type ProtocolRetrieveApiArg = {
  /** A unique integer value identifying this protocol. */
  id: number;
};
export type ProtocolUpdateApiResponse = /** status 200  */ ProtocolRead;
export type ProtocolUpdateApiArg = {
  /** A unique integer value identifying this protocol. */
  id: number;
  protocol: Protocol;
};
export type ProtocolPartialUpdateApiResponse = /** status 200  */ ProtocolRead;
export type ProtocolPartialUpdateApiArg = {
  /** A unique integer value identifying this protocol. */
  id: number;
  patchedProtocol: PatchedProtocol;
};
export type ProtocolDestroyApiResponse = unknown;
export type ProtocolDestroyApiArg = {
  /** A unique integer value identifying this protocol. */
  id: number;
};
export type ResultsTableListApiResponse = /** status 200  */ ResultsTableRead[];
export type ResultsTableListApiArg = {
  /** Filter results by project ID */
  projectId?: number;
};
export type ResultsTableCreateApiResponse = /** status 201  */ ResultsTableRead;
export type ResultsTableCreateApiArg = {
  resultsTable: ResultsTable;
};
export type ResultsTableRetrieveApiResponse =
  /** status 200  */ ResultsTableRead;
export type ResultsTableRetrieveApiArg = {
  /** A unique integer value identifying this results table. */
  id: number;
};
export type ResultsTableUpdateApiResponse = /** status 200  */ ResultsTableRead;
export type ResultsTableUpdateApiArg = {
  /** A unique integer value identifying this results table. */
  id: number;
  resultsTable: ResultsTable;
};
export type ResultsTablePartialUpdateApiResponse =
  /** status 200  */ ResultsTableRead;
export type ResultsTablePartialUpdateApiArg = {
  /** A unique integer value identifying this results table. */
  id: number;
  patchedResultsTable: PatchedResultsTable;
};
export type ResultsTableDestroyApiResponse = unknown;
export type ResultsTableDestroyApiArg = {
  /** A unique integer value identifying this results table. */
  id: number;
};
export type SessionRetrieveApiResponse = unknown;
export type SessionRetrieveApiArg = void;
export type SimulationListApiResponse = /** status 200  */ SimulationRead[];
export type SimulationListApiArg = {
  /** Filter results by project ID */
  projectId?: number;
};
export type SimulationCreateApiResponse = /** status 201  */ SimulationRead;
export type SimulationCreateApiArg = {
  simulation: Simulation;
};
export type SimulationRetrieveApiResponse = /** status 200  */ SimulationRead;
export type SimulationRetrieveApiArg = {
  /** A unique integer value identifying this simulation. */
  id: number;
};
export type SimulationUpdateApiResponse = /** status 200  */ SimulationRead;
export type SimulationUpdateApiArg = {
  /** A unique integer value identifying this simulation. */
  id: number;
  simulation: Simulation;
};
export type SimulationPartialUpdateApiResponse =
  /** status 200  */ SimulationRead;
export type SimulationPartialUpdateApiArg = {
  /** A unique integer value identifying this simulation. */
  id: number;
  patchedSimulation: PatchedSimulation;
};
export type SimulationDestroyApiResponse = unknown;
export type SimulationDestroyApiArg = {
  /** A unique integer value identifying this simulation. */
  id: number;
};
export type SubjectListApiResponse = /** status 200  */ SubjectRead[];
export type SubjectListApiArg = {
  /** Filter results by dataset ID */
  datasetId?: number;
  /** Filter results by project ID */
  projectId?: number;
};
export type SubjectCreateApiResponse = /** status 201  */ SubjectRead;
export type SubjectCreateApiArg = {
  subject: Subject;
};
export type SubjectRetrieveApiResponse = /** status 200  */ SubjectRead;
export type SubjectRetrieveApiArg = {
  /** A unique integer value identifying this subject. */
  id: number;
};
export type SubjectUpdateApiResponse = /** status 200  */ SubjectRead;
export type SubjectUpdateApiArg = {
  /** A unique integer value identifying this subject. */
  id: number;
  subject: Subject;
};
export type SubjectPartialUpdateApiResponse = /** status 200  */ SubjectRead;
export type SubjectPartialUpdateApiArg = {
  /** A unique integer value identifying this subject. */
  id: number;
  patchedSubject: PatchedSubject;
};
export type SubjectDestroyApiResponse = unknown;
export type SubjectDestroyApiArg = {
  /** A unique integer value identifying this subject. */
  id: number;
};
export type SubjectGroupListApiResponse = /** status 200  */ SubjectGroupRead[];
export type SubjectGroupListApiArg = {
  /** Filter results by dataset ID */
  datasetId?: number;
  /** Filter results by project ID */
  projectId?: number;
};
export type SubjectGroupCreateApiResponse = /** status 201  */ SubjectGroupRead;
export type SubjectGroupCreateApiArg = {
  subjectGroup: SubjectGroupWrite;
};
export type SubjectGroupRetrieveApiResponse =
  /** status 200  */ SubjectGroupRead;
export type SubjectGroupRetrieveApiArg = {
  /** A unique integer value identifying this subject group. */
  id: number;
};
export type SubjectGroupUpdateApiResponse = /** status 200  */ SubjectGroupRead;
export type SubjectGroupUpdateApiArg = {
  /** A unique integer value identifying this subject group. */
  id: number;
  subjectGroup: SubjectGroupWrite;
};
export type SubjectGroupPartialUpdateApiResponse =
  /** status 200  */ SubjectGroupRead;
export type SubjectGroupPartialUpdateApiArg = {
  /** A unique integer value identifying this subject group. */
  id: number;
  patchedSubjectGroup: PatchedSubjectGroupWrite;
};
export type SubjectGroupDestroyApiResponse = unknown;
export type SubjectGroupDestroyApiArg = {
  /** A unique integer value identifying this subject group. */
  id: number;
};
export type TagListApiResponse = /** status 200  */ TagRead[];
export type TagListApiArg = void;
export type TagCreateApiResponse = /** status 201  */ TagRead;
export type TagCreateApiArg = {
  tag: Tag;
};
export type TagRetrieveApiResponse = /** status 200  */ TagRead;
export type TagRetrieveApiArg = {
  /** A unique integer value identifying this tag. */
  id: number;
};
export type TagUpdateApiResponse = /** status 200  */ TagRead;
export type TagUpdateApiArg = {
  /** A unique integer value identifying this tag. */
  id: number;
  tag: Tag;
};
export type TagPartialUpdateApiResponse = /** status 200  */ TagRead;
export type TagPartialUpdateApiArg = {
  /** A unique integer value identifying this tag. */
  id: number;
  patchedTag: PatchedTag;
};
export type TagDestroyApiResponse = unknown;
export type TagDestroyApiArg = {
  /** A unique integer value identifying this tag. */
  id: number;
};
export type UnitListApiResponse = /** status 200  */ UnitRead[];
export type UnitListApiArg = {
  /** Which field to use when ordering the results. */
  ordering?: string;
};
export type UnitCreateApiResponse = /** status 201  */ UnitRead;
export type UnitCreateApiArg = {
  unit: Unit;
};
export type UnitRetrieveApiResponse = /** status 200  */ UnitRead;
export type UnitRetrieveApiArg = {
  /** A unique integer value identifying this unit. */
  id: number;
};
export type UnitUpdateApiResponse = /** status 200  */ UnitRead;
export type UnitUpdateApiArg = {
  /** A unique integer value identifying this unit. */
  id: number;
  unit: Unit;
};
export type UnitPartialUpdateApiResponse = /** status 200  */ UnitRead;
export type UnitPartialUpdateApiArg = {
  /** A unique integer value identifying this unit. */
  id: number;
  patchedUnit: PatchedUnit;
};
export type UnitDestroyApiResponse = unknown;
export type UnitDestroyApiArg = {
  /** A unique integer value identifying this unit. */
  id: number;
};
export type UserListApiResponse = /** status 200  */ UserRead[];
export type UserListApiArg = void;
export type UserCreateApiResponse = /** status 201  */ UserRead;
export type UserCreateApiArg = {
  user: User;
};
export type UserRetrieveApiResponse = /** status 200  */ UserRead;
export type UserRetrieveApiArg = {
  /** A unique integer value identifying this user. */
  id: number;
};
export type UserUpdateApiResponse = /** status 200  */ UserRead;
export type UserUpdateApiArg = {
  /** A unique integer value identifying this user. */
  id: number;
  user: User;
};
export type UserPartialUpdateApiResponse = /** status 200  */ UserRead;
export type UserPartialUpdateApiArg = {
  /** A unique integer value identifying this user. */
  id: number;
  patchedUser: PatchedUser;
};
export type UserDestroyApiResponse = unknown;
export type UserDestroyApiArg = {
  /** A unique integer value identifying this user. */
  id: number;
};
export type UserPlaceholderCreateApiResponse = /** status 200  */
  | UserRead
  | /** status 201  */ UserRead;
export type UserPlaceholderCreateApiArg = {
  placeholderRequest: PlaceholderRequest;
};
export type UserSearchApiResponse = /** status 200  */ UserSearchResult[];
export type UserSearchApiArg = {
  q: string;
};
export type VariableListApiResponse = /** status 200  */ VariableRead[];
export type VariableListApiArg = {
  /** Filter results by dosed_pk_model ID */
  dosedPkModelId?: number;
  /** Filter results by pd_model ID */
  pdModelId?: number;
  /** Filter results by project ID */
  projectId?: number;
};
export type VariableCreateApiResponse = /** status 201  */ VariableRead;
export type VariableCreateApiArg = {
  variable: Variable;
};
export type VariableRetrieveApiResponse = /** status 200  */ VariableRead;
export type VariableRetrieveApiArg = {
  /** A unique integer value identifying this variable. */
  id: number;
};
export type VariableUpdateApiResponse = /** status 200  */ VariableRead;
export type VariableUpdateApiArg = {
  /** A unique integer value identifying this variable. */
  id: number;
  variable: Variable;
};
export type VariablePartialUpdateApiResponse = /** status 200  */ VariableRead;
export type VariablePartialUpdateApiArg = {
  /** A unique integer value identifying this variable. */
  id: number;
  patchedVariable: PatchedVariable;
};
export type VariableDestroyApiResponse = unknown;
export type VariableDestroyApiArg = {
  /** A unique integer value identifying this variable. */
  id: number;
};
export type WhoamiRetrieveApiResponse = unknown;
export type WhoamiRetrieveApiArg = void;
export type Biomarker = {
  /** if true, this datapoint is excluded from fitting */
  exclude?: boolean;
};
export type BiomarkerRead = {
  id: number;
  /** time point of measurement, in hours. */
  time: number;
  /** value of the measurement */
  value: number;
  /** if true, this datapoint is excluded from fitting */
  exclude?: boolean;
  /** subject associated with this biomarker */
  subject: number;
  /** biomarker type, for example "concentration in mg" */
  biomarker_type: number;
};
export type PatchedBiomarker = {
  /** if true, this datapoint is excluded from fitting */
  exclude?: boolean;
};
export type PatchedBiomarkerRead = {
  id?: number;
  /** time point of measurement, in hours. */
  time?: number;
  /** value of the measurement */
  value?: number;
  /** if true, this datapoint is excluded from fitting */
  exclude?: boolean;
  /** subject associated with this biomarker */
  subject?: number;
  /** biomarker type, for example "concentration in mg" */
  biomarker_type?: number;
};
export type BiomarkerType = {
  /** name of the biomarker type */
  name: string;
  /** short description of the biomarker type */
  description?: string | null;
  /** True if this biomarker type will be displayed in the frontend, False otherwise */
  display?: boolean;
  /** Color index associated with this biomarker type. For plotting purposes in the frontend */
  color?: number;
  /** True/False if biomarker type displayed on LHS/RHS axis */
  axis?: boolean;
  /** unit for the value stored in :model:`pkpdapp.Biomarker` */
  stored_unit: number;
  /** dataset containing this biomarker measurement */
  dataset: number;
  /** unit to use when sending or displaying biomarker values */
  display_unit: number;
  /** unit for the time values stored in :model:`pkpdapp.Biomarker` */
  stored_time_unit: number;
  /** unit to use when sending or displaying time values */
  display_time_unit: number;
  /** mapped variable */
  variable?: number | null;
};
export type BiomarkerTypeRead = {
  id: number;
  data: {
    [key: string]: any[];
  } | null;
  is_continuous: boolean;
  is_categorical: boolean;
  /** name of the biomarker type */
  name: string;
  /** short description of the biomarker type */
  description?: string | null;
  /** True if this biomarker type will be displayed in the frontend, False otherwise */
  display?: boolean;
  /** Color index associated with this biomarker type. For plotting purposes in the frontend */
  color?: number;
  /** True/False if biomarker type displayed on LHS/RHS axis */
  axis?: boolean;
  /** unit for the value stored in :model:`pkpdapp.Biomarker` */
  stored_unit: number;
  /** dataset containing this biomarker measurement */
  dataset: number;
  /** unit to use when sending or displaying biomarker values */
  display_unit: number;
  /** unit for the time values stored in :model:`pkpdapp.Biomarker` */
  stored_time_unit: number;
  /** unit to use when sending or displaying time values */
  display_time_unit: number;
  /** mapped variable */
  variable?: number | null;
};
export type PatchedBiomarkerType = {
  /** name of the biomarker type */
  name?: string;
  /** short description of the biomarker type */
  description?: string | null;
  /** True if this biomarker type will be displayed in the frontend, False otherwise */
  display?: boolean;
  /** Color index associated with this biomarker type. For plotting purposes in the frontend */
  color?: number;
  /** True/False if biomarker type displayed on LHS/RHS axis */
  axis?: boolean;
  /** unit for the value stored in :model:`pkpdapp.Biomarker` */
  stored_unit?: number;
  /** dataset containing this biomarker measurement */
  dataset?: number;
  /** unit to use when sending or displaying biomarker values */
  display_unit?: number;
  /** unit for the time values stored in :model:`pkpdapp.Biomarker` */
  stored_time_unit?: number;
  /** unit to use when sending or displaying time values */
  display_time_unit?: number;
  /** mapped variable */
  variable?: number | null;
};
export type PatchedBiomarkerTypeRead = {
  id?: number;
  data?: {
    [key: string]: any[];
  } | null;
  is_continuous?: boolean;
  is_categorical?: boolean;
  /** name of the biomarker type */
  name?: string;
  /** short description of the biomarker type */
  description?: string | null;
  /** True if this biomarker type will be displayed in the frontend, False otherwise */
  display?: boolean;
  /** Color index associated with this biomarker type. For plotting purposes in the frontend */
  color?: number;
  /** True/False if biomarker type displayed on LHS/RHS axis */
  axis?: boolean;
  /** unit for the value stored in :model:`pkpdapp.Biomarker` */
  stored_unit?: number;
  /** dataset containing this biomarker measurement */
  dataset?: number;
  /** unit to use when sending or displaying biomarker values */
  display_unit?: number;
  /** unit for the time values stored in :model:`pkpdapp.Biomarker` */
  stored_time_unit?: number;
  /** unit to use when sending or displaying time values */
  display_time_unit?: number;
  /** mapped variable */
  variable?: number | null;
};
export type ChatbotErrorResponse = {
  error: string;
  code?: string;
};
export type ChatbotLimitResponse = {
  error: string;
  code: string;
  reset_date: string;
};
export type ChatbotContext = {
  page?: string | null;
  sub_page?: string | null;
};
export type KindEnum = "quick_fit";
export type ChatbotRequest = {
  conversation_id: number;
  content: string;
  context?: ChatbotContext | null;
  kind?: KindEnum;
};
export type PkpdMapping = {
  /** PKPD model that this mapping is for */
  pkpd_model: number;
  /** variable in PK part of model */
  pk_variable: number;
  /** variable in PD part of model */
  pd_variable: number;
};
export type PkpdMappingRead = {
  id: number;
  datetime: string;
  read_only: boolean;
  /** PKPD model that this mapping is for */
  pkpd_model: number;
  /** variable in PK part of model */
  pk_variable: number;
  /** variable in PD part of model */
  pd_variable: number;
};
export type DerivedVariableTypeEnum =
  | "AUC"
  | "RO"
  | "FUP"
  | "BPR"
  | "TLG"
  | "MM"
  | "EMM"
  | "EMX"
  | "IMX"
  | "TEM"
  | "TIM"
  | "POW"
  | "NPW"
  | "TDI"
  | "IND"
  | "WTC"
  | "AGC"
  | "SXC"
  | "CCC"
  | "CCT";
export type DerivedVariable = {
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** type of derived variable
    
    * `AUC` - area under curve
    * `RO` - receptor occupancy
    * `FUP` - fraction unbound plasma
    * `BPR` - blood plasma ratio
    * `TLG` - dosing lag time
    * `MM` - Michaelis-Menten
    * `EMM` - Extended Michaelis-Menten
    * `EMX` - Emax
    * `IMX` - Imax
    * `TEM` - Time Emax
    * `TIM` - Time Imax
    * `POW` - Power
    * `NPW` - Negative Power
    * `TDI` - Exponential Decay
    * `IND` - Exponential Increase
    * `WTC` - Weight covariate
    * `AGC` - Age covariate
    * `SXC` - Sex covariate
    * `CCC` - Custom continuous covariate
    * `CCT` - Custom categorical covariate */
  type: DerivedVariableTypeEnum;
  /** PKPD model that this derived variable is for */
  pkpd_model: number;
  /** base variable */
  pk_variable: number;
  /** secondary variable */
  secondary_variable?: number | null;
  /** custom covariate (CUSTOM_CONT/CUSTOM_CAT covariate types only) */
  covariate?: number | null;
};
export type DerivedVariableRead = {
  id: number;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** type of derived variable
    
    * `AUC` - area under curve
    * `RO` - receptor occupancy
    * `FUP` - fraction unbound plasma
    * `BPR` - blood plasma ratio
    * `TLG` - dosing lag time
    * `MM` - Michaelis-Menten
    * `EMM` - Extended Michaelis-Menten
    * `EMX` - Emax
    * `IMX` - Imax
    * `TEM` - Time Emax
    * `TIM` - Time Imax
    * `POW` - Power
    * `NPW` - Negative Power
    * `TDI` - Exponential Decay
    * `IND` - Exponential Increase
    * `WTC` - Weight covariate
    * `AGC` - Age covariate
    * `SXC` - Sex covariate
    * `CCC` - Custom continuous covariate
    * `CCT` - Custom categorical covariate */
  type: DerivedVariableTypeEnum;
  /** PKPD model that this derived variable is for */
  pkpd_model: number;
  /** base variable */
  pk_variable: number;
  /** secondary variable */
  secondary_variable?: number | null;
  /** custom covariate (CUSTOM_CONT/CUSTOM_CAT covariate types only) */
  covariate?: number | null;
};
export type TimeInterval = {
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** start time of interval */
  start_time: number;
  /** end time of interval */
  end_time: number;
  /** PKPD model that this time interval is for */
  pkpd_model: number;
  /** unit of interval */
  unit: number;
};
export type TimeIntervalRead = {
  id: number;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** start time of interval */
  start_time: number;
  /** end time of interval */
  end_time: number;
  /** PKPD model that this time interval is for */
  pkpd_model: number;
  /** unit of interval */
  unit: number;
};
export type CombinedModelSpeciesEnum = "H" | "R" | "N" | "M";
export type CombinedModel = {
  mappings: PkpdMapping[];
  derived_variables: DerivedVariable[];
  time_intervals: TimeInterval[];
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the model */
  name: string;
  /** species
    
    * `H` - human
    * `R` - rat
    * `N` - non-human primate
    * `M` - mouse */
  species?: CombinedModelSpeciesEnum;
  /** whether the pk model has saturation */
  has_saturation?: boolean;
  /** whether the pk model has extravascular model */
  has_extravascular?: boolean;
  /** whether the pk model has effect compartment */
  has_effect?: boolean;
  /** number of effect compartments */
  number_of_effect_compartments?: number;
  /** whether the pk model has lag */
  has_lag?: boolean;
  /** whether the pk model has anti-drug antibodies */
  has_anti_drug_antibodies?: boolean;
  /** whether the pk model has bioavailability */
  has_bioavailability?: boolean;
  /** whether the pd model has hill coefficient */
  has_hill_coefficient?: boolean;
  /** suggested time to simulate after the last dose (in the time units specified by the mmt model) */
  time_max?: number;
  /** Project that "owns" this model */
  project?: number | null;
  /** model */
  pk_model?: number | null;
  /** extravascular model */
  pk_model2?: number | null;
  /** effect compartment model */
  pk_effect_model?: number;
  /** PD part of model */
  pd_model?: number | null;
  /** second PD part of model */
  pd_model2?: number | null;
};
export type DiffSlOutput = {
  inputs: string[];
  outputs: string[];
  state_indices: {
    [key: string]: number;
  };
  code: string;
};
export type CombinedModelRead = {
  id: number;
  mappings: PkpdMappingRead[];
  derived_variables: DerivedVariableRead[];
  time_intervals: TimeIntervalRead[];
  components: string;
  variables: number[];
  mmt: string;
  diffsl: DiffSlOutput;
  sbml: string;
  time_unit: number;
  is_library_model: boolean;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the model */
  name: string;
  /** species
    
    * `H` - human
    * `R` - rat
    * `N` - non-human primate
    * `M` - mouse */
  species?: CombinedModelSpeciesEnum;
  /** whether the pk model has saturation */
  has_saturation?: boolean;
  /** whether the pk model has extravascular model */
  has_extravascular?: boolean;
  /** whether the pk model has effect compartment */
  has_effect?: boolean;
  /** number of effect compartments */
  number_of_effect_compartments?: number;
  /** whether the pk model has lag */
  has_lag?: boolean;
  /** whether the pk model has anti-drug antibodies */
  has_anti_drug_antibodies?: boolean;
  /** whether the pk model has bioavailability */
  has_bioavailability?: boolean;
  /** whether the pd model has hill coefficient */
  has_hill_coefficient?: boolean;
  /** suggested time to simulate after the last dose (in the time units specified by the mmt model) */
  time_max?: number;
  /** Project that "owns" this model */
  project?: number | null;
  /** model */
  pk_model?: number | null;
  /** extravascular model */
  pk_model2?: number | null;
  /** effect compartment model */
  pk_effect_model?: number;
  /** PD part of model */
  pd_model?: number | null;
  /** second PD part of model */
  pd_model2?: number | null;
};
export type PatchedCombinedModel = {
  mappings?: PkpdMapping[];
  derived_variables?: DerivedVariable[];
  time_intervals?: TimeInterval[];
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the model */
  name?: string;
  /** species
    
    * `H` - human
    * `R` - rat
    * `N` - non-human primate
    * `M` - mouse */
  species?: CombinedModelSpeciesEnum;
  /** whether the pk model has saturation */
  has_saturation?: boolean;
  /** whether the pk model has extravascular model */
  has_extravascular?: boolean;
  /** whether the pk model has effect compartment */
  has_effect?: boolean;
  /** number of effect compartments */
  number_of_effect_compartments?: number;
  /** whether the pk model has lag */
  has_lag?: boolean;
  /** whether the pk model has anti-drug antibodies */
  has_anti_drug_antibodies?: boolean;
  /** whether the pk model has bioavailability */
  has_bioavailability?: boolean;
  /** whether the pd model has hill coefficient */
  has_hill_coefficient?: boolean;
  /** suggested time to simulate after the last dose (in the time units specified by the mmt model) */
  time_max?: number;
  /** Project that "owns" this model */
  project?: number | null;
  /** model */
  pk_model?: number | null;
  /** extravascular model */
  pk_model2?: number | null;
  /** effect compartment model */
  pk_effect_model?: number;
  /** PD part of model */
  pd_model?: number | null;
  /** second PD part of model */
  pd_model2?: number | null;
};
export type PatchedCombinedModelRead = {
  id?: number;
  mappings?: PkpdMappingRead[];
  derived_variables?: DerivedVariableRead[];
  time_intervals?: TimeIntervalRead[];
  components?: string;
  variables?: number[];
  mmt?: string;
  diffsl?: DiffSlOutput;
  sbml?: string;
  time_unit?: number;
  is_library_model?: boolean;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the model */
  name?: string;
  /** species
    
    * `H` - human
    * `R` - rat
    * `N` - non-human primate
    * `M` - mouse */
  species?: CombinedModelSpeciesEnum;
  /** whether the pk model has saturation */
  has_saturation?: boolean;
  /** whether the pk model has extravascular model */
  has_extravascular?: boolean;
  /** whether the pk model has effect compartment */
  has_effect?: boolean;
  /** number of effect compartments */
  number_of_effect_compartments?: number;
  /** whether the pk model has lag */
  has_lag?: boolean;
  /** whether the pk model has anti-drug antibodies */
  has_anti_drug_antibodies?: boolean;
  /** whether the pk model has bioavailability */
  has_bioavailability?: boolean;
  /** whether the pd model has hill coefficient */
  has_hill_coefficient?: boolean;
  /** suggested time to simulate after the last dose (in the time units specified by the mmt model) */
  time_max?: number;
  /** Project that "owns" this model */
  project?: number | null;
  /** model */
  pk_model?: number | null;
  /** extravascular model */
  pk_model2?: number | null;
  /** effect compartment model */
  pk_effect_model?: number;
  /** PD part of model */
  pd_model?: number | null;
  /** second PD part of model */
  pd_model2?: number | null;
};
export type OptimiseResponse = {
  optimal: number[];
  loss: number;
  reason: string;
  sigma: number[];
  sigma_mult: number[] | null;
  inputs: number[];
  starting: number[];
  bounds: number[][];
  biomarker_types?: number[] | null;
  subject_groups?: number[] | null;
  max_iterations?: number | null;
  noise_models: string[];
  method: string;
  predictions:
    | {
        [key: string]: any;
      }[]
    | null;
  residuals:
    | {
        [key: string]: any;
      }[]
    | null;
  observations:
    | {
        [key: string]: any;
      }[]
    | null;
  summary_statistics:
    | {
        [key: string]: any;
      }[]
    | null;
  covariance: number[][] | null;
  condition_number: number | null;
  neg2ll: number | null;
  aic: number | null;
  bic: number | null;
  filtered_observations?: number | null;
  sigma_variables: number[] | null;
  sigma_start: number[] | null;
  sigma_bounds: number[][] | null;
  sigma_use_log_space: boolean[] | null;
  sigma_mult_start: number[] | null;
  sigma_bounds_mult: number[][] | null;
  sigma_mult_use_log_space: boolean[] | null;
};
export type ErrorResponse = {
  error: string;
};
export type NoiseModelsEnum = "additive" | "multiplicative" | "combined";
export type Optimise = {
  inputs: number[];
  starting: number[];
  bounds: number[][];
  biomarker_types?: number[] | null;
  subject_groups?: number[] | null;
  max_iterations?: number | null;
  noise_models?: NoiseModelsEnum[] | null;
  method?: string;
  sigma_start?: number[] | null;
  sigma_bounds?: number[][] | null;
  sigma_use_log_space?: boolean[] | null;
  sigma_mult_start?: number[] | null;
  sigma_bounds_mult?: number[][] | null;
  sigma_mult_use_log_space?: boolean[] | null;
  use_log_space?: boolean[] | null;
};
export type UncertaintySummary = {
  mean: number[];
  std: number[];
  quantiles: {
    [key: string]: number[];
  };
};
export type SimulateResponse = {
  time: number[];
  group?: number | null;
  sample_count: number;
  outputs: {
    [key: string]: UncertaintySummary;
  };
  parameters?: {
    [key: string]: number[];
  };
};
export type Simulate = {
  outputs: string[];
  variables: {
    [key: string]: number;
  };
  time_max?: number;
  use_diffsol?: boolean;
  sample_count?: number;
  seed?: number;
  quantiles?: number[];
};
export type CompoundTypeEnum = "SM" | "LM";
export type IntrinsicClearanceAssayEnum = "MS" | "HC";
export type Compound = {
  /** name of the compound */
  name: string;
  /** short description of the compound */
  description?: string;
  /** molecular mass for compound for conversion from mol to grams */
  molecular_mass?: number;
  compound_type?: CompoundTypeEnum;
  /** fraction unbound plasma (unitless) */
  fraction_unbound_plasma?: number | null;
  /** blood to plasma ratio (unitless) */
  blood_to_plasma_ratio?: number | null;
  /** intrinsic clearance */
  intrinsic_clearance?: number | null;
  intrinsic_clearance_assay?: IntrinsicClearanceAssayEnum;
  /** fraction unbound in plasma and red blood cells (unitless) */
  fraction_unbound_including_cells?: number | null;
  /** molecular mass for target for conversion from mol to grams */
  target_molecular_mass?: number;
  /** molecular mass for target 2 for conversion from mol to grams */
  target2_molecular_mass?: number;
  /** target concentration */
  target_concentration?: number | null;
  /** dissociation constant */
  dissociation_constant?: number | null;
  /** is the compound target soluble */
  is_soluble?: boolean;
  use_efficacy?: number | null;
  /** unit for molecular mass (e.g. g/mol) */
  molecular_mass_unit?: number;
  /** unit for intrinsic clearance */
  intrinsic_clearance_unit?: number;
  /** unit for target molecular mass (e.g. g/mol) */
  target_molecular_mass_unit?: number;
  /** unit for target 2 molecular mass (e.g. g/mol) */
  target2_molecular_mass_unit?: number;
  /** unit for target concentration */
  target_concentration_unit?: number;
  /** unit for dissociation constant */
  dissociation_unit?: number;
};
export type CompoundRead = {
  id: number;
  /** name of the compound */
  name: string;
  /** short description of the compound */
  description?: string;
  /** molecular mass for compound for conversion from mol to grams */
  molecular_mass?: number;
  compound_type?: CompoundTypeEnum;
  /** fraction unbound plasma (unitless) */
  fraction_unbound_plasma?: number | null;
  /** blood to plasma ratio (unitless) */
  blood_to_plasma_ratio?: number | null;
  /** intrinsic clearance */
  intrinsic_clearance?: number | null;
  intrinsic_clearance_assay?: IntrinsicClearanceAssayEnum;
  /** fraction unbound in plasma and red blood cells (unitless) */
  fraction_unbound_including_cells?: number | null;
  /** molecular mass for target for conversion from mol to grams */
  target_molecular_mass?: number;
  /** molecular mass for target 2 for conversion from mol to grams */
  target2_molecular_mass?: number;
  /** target concentration */
  target_concentration?: number | null;
  /** dissociation constant */
  dissociation_constant?: number | null;
  /** is the compound target soluble */
  is_soluble?: boolean;
  use_efficacy?: number | null;
  /** unit for molecular mass (e.g. g/mol) */
  molecular_mass_unit?: number;
  /** unit for intrinsic clearance */
  intrinsic_clearance_unit?: number;
  /** unit for target molecular mass (e.g. g/mol) */
  target_molecular_mass_unit?: number;
  /** unit for target 2 molecular mass (e.g. g/mol) */
  target2_molecular_mass_unit?: number;
  /** unit for target concentration */
  target_concentration_unit?: number;
  /** unit for dissociation constant */
  dissociation_unit?: number;
};
export type PatchedCompound = {
  /** name of the compound */
  name?: string;
  /** short description of the compound */
  description?: string;
  /** molecular mass for compound for conversion from mol to grams */
  molecular_mass?: number;
  compound_type?: CompoundTypeEnum;
  /** fraction unbound plasma (unitless) */
  fraction_unbound_plasma?: number | null;
  /** blood to plasma ratio (unitless) */
  blood_to_plasma_ratio?: number | null;
  /** intrinsic clearance */
  intrinsic_clearance?: number | null;
  intrinsic_clearance_assay?: IntrinsicClearanceAssayEnum;
  /** fraction unbound in plasma and red blood cells (unitless) */
  fraction_unbound_including_cells?: number | null;
  /** molecular mass for target for conversion from mol to grams */
  target_molecular_mass?: number;
  /** molecular mass for target 2 for conversion from mol to grams */
  target2_molecular_mass?: number;
  /** target concentration */
  target_concentration?: number | null;
  /** dissociation constant */
  dissociation_constant?: number | null;
  /** is the compound target soluble */
  is_soluble?: boolean;
  use_efficacy?: number | null;
  /** unit for molecular mass (e.g. g/mol) */
  molecular_mass_unit?: number;
  /** unit for intrinsic clearance */
  intrinsic_clearance_unit?: number;
  /** unit for target molecular mass (e.g. g/mol) */
  target_molecular_mass_unit?: number;
  /** unit for target 2 molecular mass (e.g. g/mol) */
  target2_molecular_mass_unit?: number;
  /** unit for target concentration */
  target_concentration_unit?: number;
  /** unit for dissociation constant */
  dissociation_unit?: number;
};
export type PatchedCompoundRead = {
  id?: number;
  /** name of the compound */
  name?: string;
  /** short description of the compound */
  description?: string;
  /** molecular mass for compound for conversion from mol to grams */
  molecular_mass?: number;
  compound_type?: CompoundTypeEnum;
  /** fraction unbound plasma (unitless) */
  fraction_unbound_plasma?: number | null;
  /** blood to plasma ratio (unitless) */
  blood_to_plasma_ratio?: number | null;
  /** intrinsic clearance */
  intrinsic_clearance?: number | null;
  intrinsic_clearance_assay?: IntrinsicClearanceAssayEnum;
  /** fraction unbound in plasma and red blood cells (unitless) */
  fraction_unbound_including_cells?: number | null;
  /** molecular mass for target for conversion from mol to grams */
  target_molecular_mass?: number;
  /** molecular mass for target 2 for conversion from mol to grams */
  target2_molecular_mass?: number;
  /** target concentration */
  target_concentration?: number | null;
  /** dissociation constant */
  dissociation_constant?: number | null;
  /** is the compound target soluble */
  is_soluble?: boolean;
  use_efficacy?: number | null;
  /** unit for molecular mass (e.g. g/mol) */
  molecular_mass_unit?: number;
  /** unit for intrinsic clearance */
  intrinsic_clearance_unit?: number;
  /** unit for target molecular mass (e.g. g/mol) */
  target_molecular_mass_unit?: number;
  /** unit for target 2 molecular mass (e.g. g/mol) */
  target2_molecular_mass_unit?: number;
  /** unit for target concentration */
  target_concentration_unit?: number;
  /** unit for dissociation constant */
  dissociation_unit?: number;
};
export type Conversation = {
  project?: number | null;
  title?: string;
};
export type ConversationRead = {
  id: number;
  project?: number | null;
  title?: string;
  created_at: string;
  last_message_at: string | null;
  last_message_preview: string;
};
export type Correlation = {
  /** first distribution of the correlated pair */
  distribution_1: number;
  /** second distribution of the correlated pair */
  distribution_2: number;
  /** Pearson correlation coefficient of the ETAs, in [-1, 1] */
  coefficient?: number;
};
export type CorrelationRead = {
  id: number;
  /** first distribution of the correlated pair */
  distribution_1: number;
  /** second distribution of the correlated pair */
  distribution_2: number;
  /** Pearson correlation coefficient of the ETAs, in [-1, 1] */
  coefficient?: number;
};
export type PatchedCorrelation = {
  /** first distribution of the correlated pair */
  distribution_1?: number;
  /** second distribution of the correlated pair */
  distribution_2?: number;
  /** Pearson correlation coefficient of the ETAs, in [-1, 1] */
  coefficient?: number;
};
export type PatchedCorrelationRead = {
  id?: number;
  /** first distribution of the correlated pair */
  distribution_1?: number;
  /** second distribution of the correlated pair */
  distribution_2?: number;
  /** Pearson correlation coefficient of the ETAs, in [-1, 1] */
  coefficient?: number;
};
export type CovariateTypeEnum = "CONT" | "CAT";
export type BuiltinEnum = "WT" | "AGE" | "SEX";
export type BlankEnum = "";
export type Covariate = {
  /** name of the covariate (e.g. albumin) */
  name: string;
  /** whether the covariate is continuous or categorical
    
    * `CONT` - Continuous
    * `CAT` - Categorical */
  type?: CovariateTypeEnum;
  /** standard covariate kind (weight/age/sex); blank for custom
    
    * `WT` - Weight
    * `AGE` - Age
    * `SEX` - Sex */
  builtin?: BuiltinEnum | BlankEnum;
  /** number of categories (categorical covariates only) */
  n_categories?: number | null;
  /** optional labels for each category (categorical covariates only); index 0 is the base category */
  category_names?: any | null;
  /** reference value used to centre this covariate's effect (continuous covariates only): P_i = tvP * (cov_i / reference)^a */
  reference_value?: number;
  /** Project that this covariate belongs to. */
  project?: number | null;
  /** unit of the covariate (continuous covariates only) */
  unit?: number | null;
};
export type CovariateRead = {
  id: number;
  /** name of the covariate (e.g. albumin) */
  name: string;
  /** whether the covariate is continuous or categorical
    
    * `CONT` - Continuous
    * `CAT` - Categorical */
  type?: CovariateTypeEnum;
  /** standard covariate kind (weight/age/sex); blank for custom
    
    * `WT` - Weight
    * `AGE` - Age
    * `SEX` - Sex */
  builtin?: BuiltinEnum | BlankEnum;
  /** number of categories (categorical covariates only) */
  n_categories?: number | null;
  /** optional labels for each category (categorical covariates only); index 0 is the base category */
  category_names?: any | null;
  /** reference value used to centre this covariate's effect (continuous covariates only): P_i = tvP * (cov_i / reference)^a */
  reference_value?: number;
  /** Project that this covariate belongs to. */
  project?: number | null;
  /** unit of the covariate (continuous covariates only) */
  unit?: number | null;
};
export type PatchedCovariate = {
  /** name of the covariate (e.g. albumin) */
  name?: string;
  /** whether the covariate is continuous or categorical
    
    * `CONT` - Continuous
    * `CAT` - Categorical */
  type?: CovariateTypeEnum;
  /** standard covariate kind (weight/age/sex); blank for custom
    
    * `WT` - Weight
    * `AGE` - Age
    * `SEX` - Sex */
  builtin?: BuiltinEnum | BlankEnum;
  /** number of categories (categorical covariates only) */
  n_categories?: number | null;
  /** optional labels for each category (categorical covariates only); index 0 is the base category */
  category_names?: any | null;
  /** reference value used to centre this covariate's effect (continuous covariates only): P_i = tvP * (cov_i / reference)^a */
  reference_value?: number;
  /** Project that this covariate belongs to. */
  project?: number | null;
  /** unit of the covariate (continuous covariates only) */
  unit?: number | null;
};
export type PatchedCovariateRead = {
  id?: number;
  /** name of the covariate (e.g. albumin) */
  name?: string;
  /** whether the covariate is continuous or categorical
    
    * `CONT` - Continuous
    * `CAT` - Categorical */
  type?: CovariateTypeEnum;
  /** standard covariate kind (weight/age/sex); blank for custom
    
    * `WT` - Weight
    * `AGE` - Age
    * `SEX` - Sex */
  builtin?: BuiltinEnum | BlankEnum;
  /** number of categories (categorical covariates only) */
  n_categories?: number | null;
  /** optional labels for each category (categorical covariates only); index 0 is the base category */
  category_names?: any | null;
  /** reference value used to centre this covariate's effect (continuous covariates only): P_i = tvP * (cov_i / reference)^a */
  reference_value?: number;
  /** Project that this covariate belongs to. */
  project?: number | null;
  /** unit of the covariate (continuous covariates only) */
  unit?: number | null;
};
export type CovariatePopulation = {
  /** median value of the covariate (continuous covariates only) */
  median?: number;
  /** variance of the log-normal random effect (continuous covariates only) */
  variance?: number;
  /** probability of each category (categorical covariates only); one entry per category, index 0 is the base category */
  category_probabilities?: any;
  /** subject group (virtual population) this distribution is for */
  subject_group: number;
  /** custom covariate this distribution describes */
  covariate: number;
};
export type CovariatePopulationRead = {
  id: number;
  /** median value of the covariate (continuous covariates only) */
  median?: number;
  /** variance of the log-normal random effect (continuous covariates only) */
  variance?: number;
  /** probability of each category (categorical covariates only); one entry per category, index 0 is the base category */
  category_probabilities?: any;
  /** subject group (virtual population) this distribution is for */
  subject_group: number;
  /** custom covariate this distribution describes */
  covariate: number;
};
export type PatchedCovariatePopulation = {
  /** median value of the covariate (continuous covariates only) */
  median?: number;
  /** variance of the log-normal random effect (continuous covariates only) */
  variance?: number;
  /** probability of each category (categorical covariates only); one entry per category, index 0 is the base category */
  category_probabilities?: any;
  /** subject group (virtual population) this distribution is for */
  subject_group?: number;
  /** custom covariate this distribution describes */
  covariate?: number;
};
export type PatchedCovariatePopulationRead = {
  id?: number;
  /** median value of the covariate (continuous covariates only) */
  median?: number;
  /** variance of the log-normal random effect (continuous covariates only) */
  variance?: number;
  /** probability of each category (categorical covariates only); one entry per category, index 0 is the base category */
  category_probabilities?: any;
  /** subject group (virtual population) this distribution is for */
  subject_group?: number;
  /** custom covariate this distribution describes */
  covariate?: number;
};
export type Dataset = {
  /** name of the dataset */
  name: string;
  /** date/time the experiment was conducted. All time measurements are relative to this date/time, which is in YYYY-MM-DD HH:MM:SS format. For example, 2020-07-18 14:30:59 */
  datetime?: string | null;
  /** short description of the dataset */
  description?: string;
  /** Project that "owns" this model */
  project?: number | null;
};
export type Dose = {
  /** starting time point of dose, see protocol for units */
  start_time: number;
  /** amount of compound administered over the duration, see protocol for units. Rate of administration is assumed constant */
  amount: number;
  /** Duration of dose administration, see protocol for units. Duration must be greater than 0. */
  duration?: number;
  /** Number of times to repeat the dose.  */
  repeats?: number;
  /** Interval between repeated doses. See protocol for units.  */
  repeat_interval?: number;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** protocol containing this dose */
  protocol?: number | null;
};
export type DoseRead = {
  id: number;
  /** starting time point of dose, see protocol for units */
  start_time: number;
  /** amount of compound administered over the duration, see protocol for units. Rate of administration is assumed constant */
  amount: number;
  /** Duration of dose administration, see protocol for units. Duration must be greater than 0. */
  duration?: number;
  /** Number of times to repeat the dose.  */
  repeats?: number;
  /** Interval between repeated doses. See protocol for units.  */
  repeat_interval?: number;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** protocol containing this dose */
  protocol?: number | null;
};
export type DoseTypeEnum = "D" | "I";
export type Protocol = {
  doses: Dose[];
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the protocol */
  name: string;
  dose_type?: DoseTypeEnum;
  /** whether the amount is per body weight */
  amount_per_body_weight?: boolean;
  /** Dataset that uses this protocol. */
  dataset?: number | null;
  /** Project that "owns" this protocol. */
  project?: number | null;
  /** drug compound */
  compound?: number | null;
  /** unit for the start_time and duration values stored in each dose */
  time_unit?: number | null;
  /** unit for the amount value stored in each dose */
  amount_unit?: number | null;
  /** dosing variable */
  variable?: number | null;
  /** Group that uses this protocol */
  group?: number | null;
};
export type ProtocolRead = {
  id: number;
  doses: DoseRead[];
  subjects: number[];
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the protocol */
  name: string;
  dose_type?: DoseTypeEnum;
  /** whether the amount is per body weight */
  amount_per_body_weight?: boolean;
  /** Dataset that uses this protocol. */
  dataset?: number | null;
  /** Project that "owns" this protocol. */
  project?: number | null;
  /** drug compound */
  compound?: number | null;
  /** unit for the start_time and duration values stored in each dose */
  time_unit?: number | null;
  /** unit for the amount value stored in each dose */
  amount_unit?: number | null;
  /** dosing variable */
  variable?: number | null;
  /** Group that uses this protocol */
  group?: number | null;
};
export type PopulationRegionEnum = "US" | "EU" | "ASIA" | "CUSTOM";
export type SubjectGroup = {
  protocols: Protocol[];
  /** name of the group */
  name: string;
  /** unique identifier in the dataset */
  id_in_dataset?: string | null;
  /** number of virtual individuals (N) in this population */
  study_size?: number;
  /** minimum age of the population (age is sampled uniformly) */
  age_min?: number;
  /** maximum age of the population (age is sampled uniformly) */
  age_max?: number;
  /** male-to-female ratio, i.e. probability an individual is male */
  m2f_ratio?: number;
  /** region used to sample body weight
    
    * `US` - United States
    * `EU` - Europe
    * `ASIA` - Asia
    * `CUSTOM` - Custom */
  population_region?: PopulationRegionEnum;
  /** Dataset that this group belongs to. */
  dataset?: number | null;
  /** Project that this group belongs to. */
  project?: number | null;
};
export type SubjectGroupRead = {
  id: number;
  subjects: number[];
  protocols: ProtocolRead[];
  covariate_populations: CovariatePopulationRead[];
  /** name of the group */
  name: string;
  /** unique identifier in the dataset */
  id_in_dataset?: string | null;
  /** number of virtual individuals (N) in this population */
  study_size?: number;
  /** minimum age of the population (age is sampled uniformly) */
  age_min?: number;
  /** maximum age of the population (age is sampled uniformly) */
  age_max?: number;
  /** male-to-female ratio, i.e. probability an individual is male */
  m2f_ratio?: number;
  /** region used to sample body weight
    
    * `US` - United States
    * `EU` - Europe
    * `ASIA` - Asia
    * `CUSTOM` - Custom */
  population_region?: PopulationRegionEnum;
  /** Dataset that this group belongs to. */
  dataset?: number | null;
  /** Project that this group belongs to. */
  project?: number | null;
};
export type SubjectGroupWrite = {
  protocols: Protocol[];
  /** on create, copy covariate population values from this group; defaults are used when unset or from another project */
  copy_covariates_from?: number | null;
  /** name of the group */
  name: string;
  /** unique identifier in the dataset */
  id_in_dataset?: string | null;
  /** number of virtual individuals (N) in this population */
  study_size?: number;
  /** minimum age of the population (age is sampled uniformly) */
  age_min?: number;
  /** maximum age of the population (age is sampled uniformly) */
  age_max?: number;
  /** male-to-female ratio, i.e. probability an individual is male */
  m2f_ratio?: number;
  /** region used to sample body weight
    
    * `US` - United States
    * `EU` - Europe
    * `ASIA` - Asia
    * `CUSTOM` - Custom */
  population_region?: PopulationRegionEnum;
  /** Dataset that this group belongs to. */
  dataset?: number | null;
  /** Project that this group belongs to. */
  project?: number | null;
};
export type DatasetRead = {
  id: number;
  biomarker_types: BiomarkerTypeRead[];
  subjects: number[];
  groups: SubjectGroupRead[];
  protocols: ProtocolRead[];
  /** name of the dataset */
  name: string;
  /** date/time the experiment was conducted. All time measurements are relative to this date/time, which is in YYYY-MM-DD HH:MM:SS format. For example, 2020-07-18 14:30:59 */
  datetime?: string | null;
  /** short description of the dataset */
  description?: string;
  /** Project that "owns" this model */
  project?: number | null;
};
export type DatasetWrite = {
  /** name of the dataset */
  name: string;
  /** date/time the experiment was conducted. All time measurements are relative to this date/time, which is in YYYY-MM-DD HH:MM:SS format. For example, 2020-07-18 14:30:59 */
  datetime?: string | null;
  /** short description of the dataset */
  description?: string;
  /** Project that "owns" this model */
  project?: number | null;
};
export type PatchedDataset = {
  /** name of the dataset */
  name?: string;
  /** date/time the experiment was conducted. All time measurements are relative to this date/time, which is in YYYY-MM-DD HH:MM:SS format. For example, 2020-07-18 14:30:59 */
  datetime?: string | null;
  /** short description of the dataset */
  description?: string;
  /** Project that "owns" this model */
  project?: number | null;
};
export type PatchedDatasetRead = {
  id?: number;
  biomarker_types?: BiomarkerTypeRead[];
  subjects?: number[];
  groups?: SubjectGroupRead[];
  protocols?: ProtocolRead[];
  /** name of the dataset */
  name?: string;
  /** date/time the experiment was conducted. All time measurements are relative to this date/time, which is in YYYY-MM-DD HH:MM:SS format. For example, 2020-07-18 14:30:59 */
  datetime?: string | null;
  /** short description of the dataset */
  description?: string;
  /** Project that "owns" this model */
  project?: number | null;
};
export type PatchedDatasetWrite = {
  /** name of the dataset */
  name?: string;
  /** date/time the experiment was conducted. All time measurements are relative to this date/time, which is in YYYY-MM-DD HH:MM:SS format. For example, 2020-07-18 14:30:59 */
  datetime?: string | null;
  /** short description of the dataset */
  description?: string;
  /** Project that "owns" this model */
  project?: number | null;
};
export type DatasetCsv = {
  name: string;
  csv: string;
};
export type Document = {
  /** Leave empty for a document shared by all projects. */
  project?: number | null;
  /** The page this document was fetched from; empty for an upload. */
  source_url?: string;
};
export type StatusEnum = "processing" | "ready" | "failed";
export type DocumentRead = {
  id: number;
  /** The name the document's chunks refer to it by. */
  filename: string;
  /** Leave empty for a document shared by all projects. */
  project?: number | null;
  created_at: string;
  status: StatusEnum;
  error: string;
  chunk_count: number | null;
  /** The page this document was fetched from; empty for an upload. */
  source_url?: string;
  /** When a PDF was last chunked, or a page last fetched. */
  updated_at: string | null;
};
export type DocumentWrite = {
  /** Leave empty for a document shared by all projects. */
  project?: number | null;
  /** The PDF, or for a document with a source URL, the page's HTML. */
  file?: string;
  /** The page this document was fetched from; empty for an upload. */
  source_url?: string;
};
export type PatchedDose = {
  /** starting time point of dose, see protocol for units */
  start_time?: number;
  /** amount of compound administered over the duration, see protocol for units. Rate of administration is assumed constant */
  amount?: number;
  /** Duration of dose administration, see protocol for units. Duration must be greater than 0. */
  duration?: number;
  /** Number of times to repeat the dose.  */
  repeats?: number;
  /** Interval between repeated doses. See protocol for units.  */
  repeat_interval?: number;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** protocol containing this dose */
  protocol?: number | null;
};
export type PatchedDoseRead = {
  id?: number;
  /** starting time point of dose, see protocol for units */
  start_time?: number;
  /** amount of compound administered over the duration, see protocol for units. Rate of administration is assumed constant */
  amount?: number;
  /** Duration of dose administration, see protocol for units. Duration must be greater than 0. */
  duration?: number;
  /** Number of times to repeat the dose.  */
  repeats?: number;
  /** Interval between repeated doses. See protocol for units.  */
  repeat_interval?: number;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** protocol containing this dose */
  protocol?: number | null;
};
export type EfficacyExperiment = {
  /** name of the experiment */
  name?: string;
  /** half maximal effective concentration */
  c50: number;
  /** Hill coefficient measure of binding */
  hill_coefficient?: number;
  /** unit for c50 */
  c50_unit: number;
  /** compound for efficacy experiment */
  compound: number;
};
export type EfficacyExperimentRead = {
  id: number;
  /** name of the experiment */
  name?: string;
  /** half maximal effective concentration */
  c50: number;
  /** Hill coefficient measure of binding */
  hill_coefficient?: number;
  /** unit for c50 */
  c50_unit: number;
  /** compound for efficacy experiment */
  compound: number;
};
export type PatchedEfficacyExperiment = {
  /** name of the experiment */
  name?: string;
  /** half maximal effective concentration */
  c50?: number;
  /** Hill coefficient measure of binding */
  hill_coefficient?: number;
  /** unit for c50 */
  c50_unit?: number;
  /** compound for efficacy experiment */
  compound?: number;
};
export type PatchedEfficacyExperimentRead = {
  id?: number;
  /** name of the experiment */
  name?: string;
  /** half maximal effective concentration */
  c50?: number;
  /** Hill coefficient measure of binding */
  hill_coefficient?: number;
  /** unit for c50 */
  c50_unit?: number;
  /** compound for efficacy experiment */
  compound?: number;
};
export type RoleEnum = "user" | "assistant" | "tool_call" | "tool_result";
export type Message = {
  role: RoleEnum;
  content: string;
  metadata?: any;
};
export type MessageRead = {
  id: number;
  role: RoleEnum;
  content: string;
  metadata?: any;
  created_at: string;
};
export type ModelTypeEnum = "PK" | "PKEF" | "PKEX" | "PD" | "TG" | "TGI";
export type NullEnum = null;
export type Pharmacodynamic = {
  mmt?: string;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the model */
  name: string;
  /** short description of the model */
  description?: string;
  /** suggested maximum time to simulate for this model (in the time units specified by the mmt model) */
  time_max?: number;
  /** whether this model is a library model (i.e. it is not an uploaded user model) */
  is_library_model?: boolean;
  /** type of model
    
    * `PK` - PK-Model
    * `PKEF` - PK-Effect-Compartment
    * `PKEX` - PK-Extravascular
    * `PD` - PD-Model
    * `TG` - Tumor-Growth
    * `TGI` - Tumor-Growth-Inhibition */
  model_type?: (ModelTypeEnum | BlankEnum | NullEnum) | null;
  /** Project that "owns" this model */
  project?: number | null;
  /** tags for the model */
  tags?: number[];
};
export type PharmacodynamicRead = {
  id: number;
  components: string;
  variables: number[];
  mmt?: string;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the model */
  name: string;
  /** short description of the model */
  description?: string;
  /** suggested maximum time to simulate for this model (in the time units specified by the mmt model) */
  time_max?: number;
  /** whether this model is a library model (i.e. it is not an uploaded user model) */
  is_library_model?: boolean;
  /** type of model
    
    * `PK` - PK-Model
    * `PKEF` - PK-Effect-Compartment
    * `PKEX` - PK-Extravascular
    * `PD` - PD-Model
    * `TG` - Tumor-Growth
    * `TGI` - Tumor-Growth-Inhibition */
  model_type?: (ModelTypeEnum | BlankEnum | NullEnum) | null;
  /** Project that "owns" this model */
  project?: number | null;
  /** tags for the model */
  tags?: number[];
};
export type PatchedPharmacodynamic = {
  mmt?: string;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the model */
  name?: string;
  /** short description of the model */
  description?: string;
  /** suggested maximum time to simulate for this model (in the time units specified by the mmt model) */
  time_max?: number;
  /** whether this model is a library model (i.e. it is not an uploaded user model) */
  is_library_model?: boolean;
  /** type of model
    
    * `PK` - PK-Model
    * `PKEF` - PK-Effect-Compartment
    * `PKEX` - PK-Extravascular
    * `PD` - PD-Model
    * `TG` - Tumor-Growth
    * `TGI` - Tumor-Growth-Inhibition */
  model_type?: (ModelTypeEnum | BlankEnum | NullEnum) | null;
  /** Project that "owns" this model */
  project?: number | null;
  /** tags for the model */
  tags?: number[];
};
export type PatchedPharmacodynamicRead = {
  id?: number;
  components?: string;
  variables?: number[];
  mmt?: string;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the model */
  name?: string;
  /** short description of the model */
  description?: string;
  /** suggested maximum time to simulate for this model (in the time units specified by the mmt model) */
  time_max?: number;
  /** whether this model is a library model (i.e. it is not an uploaded user model) */
  is_library_model?: boolean;
  /** type of model
    
    * `PK` - PK-Model
    * `PKEF` - PK-Effect-Compartment
    * `PKEX` - PK-Extravascular
    * `PD` - PD-Model
    * `TG` - Tumor-Growth
    * `TGI` - Tumor-Growth-Inhibition */
  model_type?: (ModelTypeEnum | BlankEnum | NullEnum) | null;
  /** Project that "owns" this model */
  project?: number | null;
  /** tags for the model */
  tags?: number[];
};
export type PharmacodynamicSbml = {};
export type PharmacodynamicSbmlWrite = {
  sbml: string;
};
export type Pharmacokinetic = {
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the model */
  name: string;
  /** short description of the model */
  description?: string;
  /** the model represented using mmt (see https://myokit.readthedocs) */
  mmt?: string;
  /** suggested maximum time to simulate for this model (in the time units specified by the mmt model) */
  time_max?: number;
  /** whether this model is a library model (i.e. it is not an uploaded user model) */
  is_library_model?: boolean;
  /** type of model
    
    * `PK` - PK-Model
    * `PKEF` - PK-Effect-Compartment
    * `PKEX` - PK-Extravascular
    * `PD` - PD-Model
    * `TG` - Tumor-Growth
    * `TGI` - Tumor-Growth-Inhibition */
  model_type?: (ModelTypeEnum | BlankEnum | NullEnum) | null;
  /** tags for the model */
  tags?: number[];
};
export type PharmacokineticRead = {
  id: number;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the model */
  name: string;
  /** short description of the model */
  description?: string;
  /** the model represented using mmt (see https://myokit.readthedocs) */
  mmt?: string;
  /** suggested maximum time to simulate for this model (in the time units specified by the mmt model) */
  time_max?: number;
  /** whether this model is a library model (i.e. it is not an uploaded user model) */
  is_library_model?: boolean;
  /** type of model
    
    * `PK` - PK-Model
    * `PKEF` - PK-Effect-Compartment
    * `PKEX` - PK-Extravascular
    * `PD` - PD-Model
    * `TG` - Tumor-Growth
    * `TGI` - Tumor-Growth-Inhibition */
  model_type?: (ModelTypeEnum | BlankEnum | NullEnum) | null;
  /** tags for the model */
  tags?: number[];
};
export type PatchedPharmacokinetic = {
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the model */
  name?: string;
  /** short description of the model */
  description?: string;
  /** the model represented using mmt (see https://myokit.readthedocs) */
  mmt?: string;
  /** suggested maximum time to simulate for this model (in the time units specified by the mmt model) */
  time_max?: number;
  /** whether this model is a library model (i.e. it is not an uploaded user model) */
  is_library_model?: boolean;
  /** type of model
    
    * `PK` - PK-Model
    * `PKEF` - PK-Effect-Compartment
    * `PKEX` - PK-Extravascular
    * `PD` - PD-Model
    * `TG` - Tumor-Growth
    * `TGI` - Tumor-Growth-Inhibition */
  model_type?: (ModelTypeEnum | BlankEnum | NullEnum) | null;
  /** tags for the model */
  tags?: number[];
};
export type PatchedPharmacokineticRead = {
  id?: number;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the model */
  name?: string;
  /** short description of the model */
  description?: string;
  /** the model represented using mmt (see https://myokit.readthedocs) */
  mmt?: string;
  /** suggested maximum time to simulate for this model (in the time units specified by the mmt model) */
  time_max?: number;
  /** whether this model is a library model (i.e. it is not an uploaded user model) */
  is_library_model?: boolean;
  /** type of model
    
    * `PK` - PK-Model
    * `PKEF` - PK-Effect-Compartment
    * `PKEX` - PK-Extravascular
    * `PD` - PD-Model
    * `TG` - Tumor-Growth
    * `TGI` - Tumor-Growth-Inhibition */
  model_type?: (ModelTypeEnum | BlankEnum | NullEnum) | null;
  /** tags for the model */
  tags?: number[];
};
export type ProjectAccess = {
  /** True if user has read access only */
  read_only?: boolean;
  user: number;
};
export type ProjectAccessRead = {
  id: number;
  /** True if user has read access only */
  read_only?: boolean;
  user: number;
  project: number;
};
export type ProjectSpeciesEnum = "M" | "R" | "H" | "K" | "O";
export type Project = {
  user_access: ProjectAccess[];
  /** name of the project */
  name: string;
  /** short description of the project */
  description?: string;
  /** comma separated list of tags for this project */
  tags?: string;
  /** subject species
    
    * `M` - Mouse
    * `R` - Rat
    * `H` - Human
    * `K` - Monkey
    * `O` - Other */
  species?: ProjectSpeciesEnum;
  /** species weight */
  species_weight?: number;
  version?: number;
  compound: number;
  species_weight_unit?: number;
  /** saved PK model tags for this project */
  pk_tags?: number[];
  /** saved PD model tags for this project */
  pd_tags?: number[];
};
export type ProjectRead = {
  id: number;
  user_access: ProjectAccessRead[];
  datasets: number[];
  protocols: number[];
  /** name of the project */
  name: string;
  /** short description of the project */
  description?: string;
  created: string;
  /** comma separated list of tags for this project */
  tags?: string;
  /** subject species
    
    * `M` - Mouse
    * `R` - Rat
    * `H` - Human
    * `K` - Monkey
    * `O` - Other */
  species?: ProjectSpeciesEnum;
  /** species weight */
  species_weight?: number;
  version?: number;
  compound: number;
  species_weight_unit?: number;
  /** users with access to this project */
  users: number[];
  /** saved PK model tags for this project */
  pk_tags?: number[];
  /** saved PD model tags for this project */
  pd_tags?: number[];
};
export type PatchedProject = {
  user_access?: ProjectAccess[];
  /** name of the project */
  name?: string;
  /** short description of the project */
  description?: string;
  /** comma separated list of tags for this project */
  tags?: string;
  /** subject species
    
    * `M` - Mouse
    * `R` - Rat
    * `H` - Human
    * `K` - Monkey
    * `O` - Other */
  species?: ProjectSpeciesEnum;
  /** species weight */
  species_weight?: number;
  version?: number;
  compound?: number;
  species_weight_unit?: number;
  /** saved PK model tags for this project */
  pk_tags?: number[];
  /** saved PD model tags for this project */
  pd_tags?: number[];
};
export type PatchedProjectRead = {
  id?: number;
  user_access?: ProjectAccessRead[];
  datasets?: number[];
  protocols?: number[];
  /** name of the project */
  name?: string;
  /** short description of the project */
  description?: string;
  created?: string;
  /** comma separated list of tags for this project */
  tags?: string;
  /** subject species
    
    * `M` - Mouse
    * `R` - Rat
    * `H` - Human
    * `K` - Monkey
    * `O` - Other */
  species?: ProjectSpeciesEnum;
  /** species weight */
  species_weight?: number;
  version?: number;
  compound?: number;
  species_weight_unit?: number;
  /** users with access to this project */
  users?: number[];
  /** saved PK model tags for this project */
  pk_tags?: number[];
  /** saved PD model tags for this project */
  pd_tags?: number[];
};
export type Monolix = {};
export type MonolixRead = {
  data: string;
  pd_model: string;
  pk_model: string;
};
export type MonolixWrite = {
  data_csv: string;
  model_txt: string;
  project_mlxtran: string;
};
export type PatchedProjectAccess = {
  /** True if user has read access only */
  read_only?: boolean;
  user?: number;
};
export type PatchedProjectAccessRead = {
  id?: number;
  /** True if user has read access only */
  read_only?: boolean;
  user?: number;
  project?: number;
};
export type PatchedProtocol = {
  doses?: Dose[];
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the protocol */
  name?: string;
  dose_type?: DoseTypeEnum;
  /** whether the amount is per body weight */
  amount_per_body_weight?: boolean;
  /** Dataset that uses this protocol. */
  dataset?: number | null;
  /** Project that "owns" this protocol. */
  project?: number | null;
  /** drug compound */
  compound?: number | null;
  /** unit for the start_time and duration values stored in each dose */
  time_unit?: number | null;
  /** unit for the amount value stored in each dose */
  amount_unit?: number | null;
  /** dosing variable */
  variable?: number | null;
  /** Group that uses this protocol */
  group?: number | null;
};
export type PatchedProtocolRead = {
  id?: number;
  doses?: DoseRead[];
  subjects?: number[];
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  /** name of the protocol */
  name?: string;
  dose_type?: DoseTypeEnum;
  /** whether the amount is per body weight */
  amount_per_body_weight?: boolean;
  /** Dataset that uses this protocol. */
  dataset?: number | null;
  /** Project that "owns" this protocol. */
  project?: number | null;
  /** drug compound */
  compound?: number | null;
  /** unit for the start_time and duration values stored in each dose */
  time_unit?: number | null;
  /** unit for the amount value stored in each dose */
  amount_unit?: number | null;
  /** dosing variable */
  variable?: number | null;
  /** Group that uses this protocol */
  group?: number | null;
};
export type RowsEnum = "parameters" | "variables" | "groups" | "intervals";
export type ColumnsEnum = "parameters" | "variables" | "groups" | "intervals";
export type ResultsTable = {
  /** name of the table */
  name: string;
  /** parameter to display as table rows
    
    * `parameters` - Secondary parameters of the model.
    * `variables` - Model variables.
    * `groups` - Subject groups.
    * `intervals` - Time intervals. */
  rows: RowsEnum;
  /** parameter to display as table columns
    
    * `parameters` - Secondary parameters of the model.
    * `variables` - Model variables.
    * `groups` - Subject groups.
    * `intervals` - Time intervals. */
  columns: ColumnsEnum;
  /** Filters to apply to the table. */
  filters?: any | null;
  /** Project that this table belongs to. */
  project?: number | null;
};
export type ResultsTableRead = {
  id: number;
  /** name of the table */
  name: string;
  /** parameter to display as table rows
    
    * `parameters` - Secondary parameters of the model.
    * `variables` - Model variables.
    * `groups` - Subject groups.
    * `intervals` - Time intervals. */
  rows: RowsEnum;
  /** parameter to display as table columns
    
    * `parameters` - Secondary parameters of the model.
    * `variables` - Model variables.
    * `groups` - Subject groups.
    * `intervals` - Time intervals. */
  columns: ColumnsEnum;
  /** Filters to apply to the table. */
  filters?: any | null;
  /** Project that this table belongs to. */
  project?: number | null;
};
export type PatchedResultsTable = {
  /** name of the table */
  name?: string;
  /** parameter to display as table rows
    
    * `parameters` - Secondary parameters of the model.
    * `variables` - Model variables.
    * `groups` - Subject groups.
    * `intervals` - Time intervals. */
  rows?: RowsEnum;
  /** parameter to display as table columns
    
    * `parameters` - Secondary parameters of the model.
    * `variables` - Model variables.
    * `groups` - Subject groups.
    * `intervals` - Time intervals. */
  columns?: ColumnsEnum;
  /** Filters to apply to the table. */
  filters?: any | null;
  /** Project that this table belongs to. */
  project?: number | null;
};
export type PatchedResultsTableRead = {
  id?: number;
  /** name of the table */
  name?: string;
  /** parameter to display as table rows
    
    * `parameters` - Secondary parameters of the model.
    * `variables` - Model variables.
    * `groups` - Subject groups.
    * `intervals` - Time intervals. */
  rows?: RowsEnum;
  /** parameter to display as table columns
    
    * `parameters` - Secondary parameters of the model.
    * `variables` - Model variables.
    * `groups` - Subject groups.
    * `intervals` - Time intervals. */
  columns?: ColumnsEnum;
  /** Filters to apply to the table. */
  filters?: any | null;
  /** Project that this table belongs to. */
  project?: number | null;
};
export type SimulationSlider = {
  variable: number;
};
export type SimulationSliderRead = {
  id: number;
  variable: number;
};
export type SimulationYAxis = {
  /** True if the variable is plotted on the right y axis */
  right?: boolean;
  variable: number;
};
export type SimulationYAxisRead = {
  id: number;
  /** True if the variable is plotted on the right y axis */
  right?: boolean;
  variable: number;
};
export type SimulationCxLine = {
  /** value of the line */
  value: number;
};
export type SimulationCxLineRead = {
  id: number;
  /** value of the line */
  value: number;
};
export type Y2ScaleEnum = "lin" | "lg2" | "lg10" | "ln";
export type SimulationPlot = {
  y_axes: SimulationYAxis[];
  cx_lines: SimulationCxLine[];
  /** index of the plot in the simulation */
  index: number;
  /** scale for x axis
    
    * `lin` - Linear
    * `lg2` - Log2
    * `lg10` - Log10
    * `ln` - Ln */
  x_scale?: Y2ScaleEnum;
  /** scale for y axis
    
    * `lin` - Linear
    * `lg2` - Log2
    * `lg10` - Log10
    * `ln` - Ln */
  y_scale?: Y2ScaleEnum;
  /** scale for rhs y axis
    
    * `lin` - Linear
    * `lg2` - Log2
    * `lg10` - Log10
    * `ln` - Ln */
  y2_scale?: Y2ScaleEnum;
  /** label for x axis */
  x_label?: string;
  /** label for y axis */
  y_label?: string;
  /** label for rhs y axis */
  y2_label?: string;
  /** lower bound for the y axis */
  min?: number | null;
  /** upper bound for the y axis */
  max?: number | null;
  /** lower bound for the rhs y axis */
  min2?: number | null;
  /** upper bound for the rhs y axis */
  max2?: number | null;
  /** unit for x axis */
  x_unit: number;
  /** unit for y axis */
  y_unit?: number | null;
  /** unit for rhs y axis */
  y_unit2?: number | null;
};
export type SimulationPlotRead = {
  id: number;
  y_axes: SimulationYAxisRead[];
  cx_lines: SimulationCxLineRead[];
  /** index of the plot in the simulation */
  index: number;
  /** scale for x axis
    
    * `lin` - Linear
    * `lg2` - Log2
    * `lg10` - Log10
    * `ln` - Ln */
  x_scale?: Y2ScaleEnum;
  /** scale for y axis
    
    * `lin` - Linear
    * `lg2` - Log2
    * `lg10` - Log10
    * `ln` - Ln */
  y_scale?: Y2ScaleEnum;
  /** scale for rhs y axis
    
    * `lin` - Linear
    * `lg2` - Log2
    * `lg10` - Log10
    * `ln` - Ln */
  y2_scale?: Y2ScaleEnum;
  /** label for x axis */
  x_label?: string;
  /** label for y axis */
  y_label?: string;
  /** label for rhs y axis */
  y2_label?: string;
  /** lower bound for the y axis */
  min?: number | null;
  /** upper bound for the y axis */
  max?: number | null;
  /** lower bound for the rhs y axis */
  min2?: number | null;
  /** upper bound for the rhs y axis */
  max2?: number | null;
  /** unit for x axis */
  x_unit: number;
  /** unit for y axis */
  y_unit?: number | null;
  /** unit for rhs y axis */
  y_unit2?: number | null;
};
export type Simulation = {
  sliders: SimulationSlider[];
  plots: SimulationPlot[];
  /** name of the simulation */
  name: string;
  /** number of subplot rows */
  nrows?: number;
  /** number of subplot columns */
  ncols?: number;
  /** maximum time for the simulation */
  time_max?: number;
  /** absolute tolerance for the simulation */
  abs_tolerance?: number;
  /** relative tolerance for the simulation */
  rel_tolerance?: number;
  project: number;
  /** unit for maximum time */
  time_max_unit: number;
};
export type SimulationRead = {
  id: number;
  sliders: SimulationSliderRead[];
  plots: SimulationPlotRead[];
  /** name of the simulation */
  name: string;
  /** number of subplot rows */
  nrows?: number;
  /** number of subplot columns */
  ncols?: number;
  /** maximum time for the simulation */
  time_max?: number;
  /** absolute tolerance for the simulation */
  abs_tolerance?: number;
  /** relative tolerance for the simulation */
  rel_tolerance?: number;
  project: number;
  /** unit for maximum time */
  time_max_unit: number;
};
export type PatchedSimulation = {
  sliders?: SimulationSlider[];
  plots?: SimulationPlot[];
  /** name of the simulation */
  name?: string;
  /** number of subplot rows */
  nrows?: number;
  /** number of subplot columns */
  ncols?: number;
  /** maximum time for the simulation */
  time_max?: number;
  /** absolute tolerance for the simulation */
  abs_tolerance?: number;
  /** relative tolerance for the simulation */
  rel_tolerance?: number;
  project?: number;
  /** unit for maximum time */
  time_max_unit?: number;
};
export type PatchedSimulationRead = {
  id?: number;
  sliders?: SimulationSliderRead[];
  plots?: SimulationPlotRead[];
  /** name of the simulation */
  name?: string;
  /** number of subplot rows */
  nrows?: number;
  /** number of subplot columns */
  ncols?: number;
  /** maximum time for the simulation */
  time_max?: number;
  /** absolute tolerance for the simulation */
  abs_tolerance?: number;
  /** relative tolerance for the simulation */
  rel_tolerance?: number;
  project?: number;
  /** unit for maximum time */
  time_max_unit?: number;
};
export type Subject = {
  /** unique id in the dataset */
  id_in_dataset: number;
  /** Shape index associated with this subject. For plotting purposes in the frontend */
  shape?: number;
  /** True if this subject will be displayed in the frontend, False otherwise */
  display?: boolean;
  /** subject metadata */
  metadata?: string;
  /** dataset containing this subject */
  dataset: number;
  /** dosing protocol for this subject. */
  protocol?: number | null;
  /** subject group containing this subject. */
  group?: number | null;
};
export type SubjectRead = {
  id: number;
  /** unique id in the dataset */
  id_in_dataset: number;
  /** Shape index associated with this subject. For plotting purposes in the frontend */
  shape?: number;
  /** True if this subject will be displayed in the frontend, False otherwise */
  display?: boolean;
  /** subject metadata */
  metadata?: string;
  /** dataset containing this subject */
  dataset: number;
  /** dosing protocol for this subject. */
  protocol?: number | null;
  /** subject group containing this subject. */
  group?: number | null;
};
export type PatchedSubject = {
  /** unique id in the dataset */
  id_in_dataset?: number;
  /** Shape index associated with this subject. For plotting purposes in the frontend */
  shape?: number;
  /** True if this subject will be displayed in the frontend, False otherwise */
  display?: boolean;
  /** subject metadata */
  metadata?: string;
  /** dataset containing this subject */
  dataset?: number;
  /** dosing protocol for this subject. */
  protocol?: number | null;
  /** subject group containing this subject. */
  group?: number | null;
};
export type PatchedSubjectRead = {
  id?: number;
  /** unique id in the dataset */
  id_in_dataset?: number;
  /** Shape index associated with this subject. For plotting purposes in the frontend */
  shape?: number;
  /** True if this subject will be displayed in the frontend, False otherwise */
  display?: boolean;
  /** subject metadata */
  metadata?: string;
  /** dataset containing this subject */
  dataset?: number;
  /** dosing protocol for this subject. */
  protocol?: number | null;
  /** subject group containing this subject. */
  group?: number | null;
};
export type PatchedSubjectGroup = {
  protocols?: Protocol[];
  /** name of the group */
  name?: string;
  /** unique identifier in the dataset */
  id_in_dataset?: string | null;
  /** number of virtual individuals (N) in this population */
  study_size?: number;
  /** minimum age of the population (age is sampled uniformly) */
  age_min?: number;
  /** maximum age of the population (age is sampled uniformly) */
  age_max?: number;
  /** male-to-female ratio, i.e. probability an individual is male */
  m2f_ratio?: number;
  /** region used to sample body weight
    
    * `US` - United States
    * `EU` - Europe
    * `ASIA` - Asia
    * `CUSTOM` - Custom */
  population_region?: PopulationRegionEnum;
  /** Dataset that this group belongs to. */
  dataset?: number | null;
  /** Project that this group belongs to. */
  project?: number | null;
};
export type PatchedSubjectGroupRead = {
  id?: number;
  subjects?: number[];
  protocols?: ProtocolRead[];
  covariate_populations?: CovariatePopulationRead[];
  /** name of the group */
  name?: string;
  /** unique identifier in the dataset */
  id_in_dataset?: string | null;
  /** number of virtual individuals (N) in this population */
  study_size?: number;
  /** minimum age of the population (age is sampled uniformly) */
  age_min?: number;
  /** maximum age of the population (age is sampled uniformly) */
  age_max?: number;
  /** male-to-female ratio, i.e. probability an individual is male */
  m2f_ratio?: number;
  /** region used to sample body weight
    
    * `US` - United States
    * `EU` - Europe
    * `ASIA` - Asia
    * `CUSTOM` - Custom */
  population_region?: PopulationRegionEnum;
  /** Dataset that this group belongs to. */
  dataset?: number | null;
  /** Project that this group belongs to. */
  project?: number | null;
};
export type PatchedSubjectGroupWrite = {
  protocols?: Protocol[];
  /** on create, copy covariate population values from this group; defaults are used when unset or from another project */
  copy_covariates_from?: number | null;
  /** name of the group */
  name?: string;
  /** unique identifier in the dataset */
  id_in_dataset?: string | null;
  /** number of virtual individuals (N) in this population */
  study_size?: number;
  /** minimum age of the population (age is sampled uniformly) */
  age_min?: number;
  /** maximum age of the population (age is sampled uniformly) */
  age_max?: number;
  /** male-to-female ratio, i.e. probability an individual is male */
  m2f_ratio?: number;
  /** region used to sample body weight
    
    * `US` - United States
    * `EU` - Europe
    * `ASIA` - Asia
    * `CUSTOM` - Custom */
  population_region?: PopulationRegionEnum;
  /** Dataset that this group belongs to. */
  dataset?: number | null;
  /** Project that this group belongs to. */
  project?: number | null;
};
export type Tag = {
  /** name of the tag */
  name: string;
};
export type TagRead = {
  id: number;
  /** name of the tag */
  name: string;
};
export type PatchedTag = {
  /** name of the tag */
  name?: string;
};
export type PatchedTagRead = {
  id?: number;
  /** name of the tag */
  name?: string;
};
export type Unit = {
  /** symbol for unit display */
  symbol: string;
  /** grams exponent */
  g?: number;
  /** meters exponent */
  m?: number;
  /** seconds exponent */
  s?: number;
  /** ampere exponent */
  A?: number;
  /** kelvin exponent */
  K?: number;
  /** candela exponent */
  cd?: number;
  /** mole exponent */
  mol?: number;
  /** multiplier in powers of 10 */
  multiplier?: number;
};
export type UnitRead = {
  id: number;
  /** symbol for unit display */
  symbol: string;
  /** grams exponent */
  g?: number;
  /** meters exponent */
  m?: number;
  /** seconds exponent */
  s?: number;
  /** ampere exponent */
  A?: number;
  /** kelvin exponent */
  K?: number;
  /** candela exponent */
  cd?: number;
  /** mole exponent */
  mol?: number;
  /** multiplier in powers of 10 */
  multiplier?: number;
};
export type PatchedUnit = {
  /** symbol for unit display */
  symbol?: string;
  /** grams exponent */
  g?: number;
  /** meters exponent */
  m?: number;
  /** seconds exponent */
  s?: number;
  /** ampere exponent */
  A?: number;
  /** kelvin exponent */
  K?: number;
  /** candela exponent */
  cd?: number;
  /** mole exponent */
  mol?: number;
  /** multiplier in powers of 10 */
  multiplier?: number;
};
export type PatchedUnitRead = {
  id?: number;
  /** symbol for unit display */
  symbol?: string;
  /** grams exponent */
  g?: number;
  /** meters exponent */
  m?: number;
  /** seconds exponent */
  s?: number;
  /** ampere exponent */
  A?: number;
  /** kelvin exponent */
  K?: number;
  /** candela exponent */
  cd?: number;
  /** mole exponent */
  mol?: number;
  /** multiplier in powers of 10 */
  multiplier?: number;
};
export type User = {
  /** Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only. */
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string;
};
export type Profile = {
  /** the user's department */
  department?: string;
  /** user was added via a project share but has not yet logged in */
  is_placeholder?: boolean;
  user: number;
};
export type ProfileRead = {
  id: number;
  /** the user's department */
  department?: string;
  /** user was added via a project share but has not yet logged in */
  is_placeholder?: boolean;
  user: number;
};
export type UserRead = {
  id: number;
  /** Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only. */
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  profile: ProfileRead;
  project_set: number[];
};
export type PatchedUser = {
  /** Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only. */
  username?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
};
export type PatchedUserRead = {
  id?: number;
  /** Required. 150 characters or fewer. Letters, digits and @/./+/-/_ only. */
  username?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  profile?: ProfileRead;
  project_set?: number[];
};
export type PlaceholderRequest = {
  username: string;
};
export type UserSearchResult = {
  id: number | null;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  department: string;
  is_placeholder: boolean;
};
export type PdfEnum = "normal" | "lognormal" | "logit";
export type Distribution = {
  /** probability density function
    
    * `normal` - Normal
    * `lognormal` - Log-normal
    * `logit` - Logit-normal */
  pdf?: PdfEnum;
  /** variance of the ETA (normal random effect) */
  variance?: number;
};
export type DistributionRead = {
  id: number;
  /** probability density function
    
    * `normal` - Normal
    * `lognormal` - Log-normal
    * `logit` - Logit-normal */
  pdf?: PdfEnum;
  /** variance of the ETA (normal random effect) */
  variance?: number;
};
export type Variable = {
  distribution?: Distribution | null;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  is_public?: boolean;
  /** lowest possible value for this variable */
  lower_bound?: number | null;
  /** largest possible value for this variable */
  upper_bound?: number | null;
  /** default value for this variable */
  default_value?: number;
  /** lower threshold for this variable */
  lower_threshold?: number | null;
  /** upper threshold for this variable */
  upper_threshold?: number | null;
  /** True if default_value is stored as the log of this value */
  is_log?: boolean;
  /** name of the variable */
  name: string;
  /** description of the variable */
  description?: string | null;
  /** myokit binding of the variable (e.g. time) */
  binding?: string | null;
  /** fully qualitifed name of the variable */
  qname: string;
  /** whether the unit is per body weight */
  unit_per_body_weight?: boolean;
  /** if unit is None then this is the unit of this variable as a string */
  unit_symbol?: string | null;
  /** True for a constant variable of the model, i.e. a parameter. False if non-constant, i.e. an output of the model (default is True) */
  constant?: boolean;
  /** True if it is a state variable of the model and has an initial condition parameter (default is False) */
  state?: boolean;
  /** Color index associated with this variable. For display purposes in the frontend */
  color?: number;
  /** True if this variable will be displayed in the frontend, False otherwise */
  display?: boolean;
  /** False/True if biomarker type displayed on LHS/RHS axis */
  axis?: boolean;
  /** display unit for secondary parameters */
  secondary_unit?: number | null;
  /** variable values are in this unit (note this might be different from the unit in the stored sbml) */
  unit?: number | null;
  /** pharmacodynamic model */
  pd_model?: number | null;
  /** pharmacokinetic model */
  pk_model?: number | null;
  /** dosed pharmacokinetic model */
  dosed_pk_model?: number | null;
};
export type VariableRead = {
  id: number;
  protocols: number[];
  distribution?: DistributionRead | null;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  is_public?: boolean;
  /** lowest possible value for this variable */
  lower_bound?: number | null;
  /** largest possible value for this variable */
  upper_bound?: number | null;
  /** default value for this variable */
  default_value?: number;
  /** lower threshold for this variable */
  lower_threshold?: number | null;
  /** upper threshold for this variable */
  upper_threshold?: number | null;
  /** True if default_value is stored as the log of this value */
  is_log?: boolean;
  /** name of the variable */
  name: string;
  /** description of the variable */
  description?: string | null;
  /** myokit binding of the variable (e.g. time) */
  binding?: string | null;
  /** fully qualitifed name of the variable */
  qname: string;
  /** whether the unit is per body weight */
  unit_per_body_weight?: boolean;
  /** if unit is None then this is the unit of this variable as a string */
  unit_symbol?: string | null;
  /** True for a constant variable of the model, i.e. a parameter. False if non-constant, i.e. an output of the model (default is True) */
  constant?: boolean;
  /** True if it is a state variable of the model and has an initial condition parameter (default is False) */
  state?: boolean;
  /** Color index associated with this variable. For display purposes in the frontend */
  color?: number;
  /** True if this variable will be displayed in the frontend, False otherwise */
  display?: boolean;
  /** False/True if biomarker type displayed on LHS/RHS axis */
  axis?: boolean;
  /** display unit for secondary parameters */
  secondary_unit?: number | null;
  /** variable values are in this unit (note this might be different from the unit in the stored sbml) */
  unit?: number | null;
  /** pharmacodynamic model */
  pd_model?: number | null;
  /** pharmacokinetic model */
  pk_model?: number | null;
  /** dosed pharmacokinetic model */
  dosed_pk_model?: number | null;
};
export type PatchedVariable = {
  distribution?: Distribution | null;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  is_public?: boolean;
  /** lowest possible value for this variable */
  lower_bound?: number | null;
  /** largest possible value for this variable */
  upper_bound?: number | null;
  /** default value for this variable */
  default_value?: number;
  /** lower threshold for this variable */
  lower_threshold?: number | null;
  /** upper threshold for this variable */
  upper_threshold?: number | null;
  /** True if default_value is stored as the log of this value */
  is_log?: boolean;
  /** name of the variable */
  name?: string;
  /** description of the variable */
  description?: string | null;
  /** myokit binding of the variable (e.g. time) */
  binding?: string | null;
  /** fully qualitifed name of the variable */
  qname?: string;
  /** whether the unit is per body weight */
  unit_per_body_weight?: boolean;
  /** if unit is None then this is the unit of this variable as a string */
  unit_symbol?: string | null;
  /** True for a constant variable of the model, i.e. a parameter. False if non-constant, i.e. an output of the model (default is True) */
  constant?: boolean;
  /** True if it is a state variable of the model and has an initial condition parameter (default is False) */
  state?: boolean;
  /** Color index associated with this variable. For display purposes in the frontend */
  color?: number;
  /** True if this variable will be displayed in the frontend, False otherwise */
  display?: boolean;
  /** False/True if biomarker type displayed on LHS/RHS axis */
  axis?: boolean;
  /** display unit for secondary parameters */
  secondary_unit?: number | null;
  /** variable values are in this unit (note this might be different from the unit in the stored sbml) */
  unit?: number | null;
  /** pharmacodynamic model */
  pd_model?: number | null;
  /** pharmacokinetic model */
  pk_model?: number | null;
  /** dosed pharmacokinetic model */
  dosed_pk_model?: number | null;
};
export type PatchedVariableRead = {
  id?: number;
  protocols?: number[];
  distribution?: DistributionRead | null;
  /** true if object has been stored */
  read_only?: boolean;
  /** datetime the object was stored. */
  datetime?: string | null;
  is_public?: boolean;
  /** lowest possible value for this variable */
  lower_bound?: number | null;
  /** largest possible value for this variable */
  upper_bound?: number | null;
  /** default value for this variable */
  default_value?: number;
  /** lower threshold for this variable */
  lower_threshold?: number | null;
  /** upper threshold for this variable */
  upper_threshold?: number | null;
  /** True if default_value is stored as the log of this value */
  is_log?: boolean;
  /** name of the variable */
  name?: string;
  /** description of the variable */
  description?: string | null;
  /** myokit binding of the variable (e.g. time) */
  binding?: string | null;
  /** fully qualitifed name of the variable */
  qname?: string;
  /** whether the unit is per body weight */
  unit_per_body_weight?: boolean;
  /** if unit is None then this is the unit of this variable as a string */
  unit_symbol?: string | null;
  /** True for a constant variable of the model, i.e. a parameter. False if non-constant, i.e. an output of the model (default is True) */
  constant?: boolean;
  /** True if it is a state variable of the model and has an initial condition parameter (default is False) */
  state?: boolean;
  /** Color index associated with this variable. For display purposes in the frontend */
  color?: number;
  /** True if this variable will be displayed in the frontend, False otherwise */
  display?: boolean;
  /** False/True if biomarker type displayed on LHS/RHS axis */
  axis?: boolean;
  /** display unit for secondary parameters */
  secondary_unit?: number | null;
  /** variable values are in this unit (note this might be different from the unit in the stored sbml) */
  unit?: number | null;
  /** pharmacodynamic model */
  pd_model?: number | null;
  /** pharmacokinetic model */
  pk_model?: number | null;
  /** dosed pharmacokinetic model */
  dosed_pk_model?: number | null;
};
export const {
  useAuceCreateMutation,
  useBiomarkerListQuery,
  useBiomarkerCreateMutation,
  useBiomarkerRetrieveQuery,
  useBiomarkerUpdateMutation,
  useBiomarkerPartialUpdateMutation,
  useBiomarkerDestroyMutation,
  useBiomarkerTypeListQuery,
  useBiomarkerTypeCreateMutation,
  useBiomarkerTypeRetrieveQuery,
  useBiomarkerTypeUpdateMutation,
  useBiomarkerTypePartialUpdateMutation,
  useBiomarkerTypeDestroyMutation,
  useChatbotCreateMutation,
  useCombinedModelListQuery,
  useCombinedModelCreateMutation,
  useCombinedModelRetrieveQuery,
  useCombinedModelUpdateMutation,
  useCombinedModelPartialUpdateMutation,
  useCombinedModelDestroyMutation,
  useCombinedModelOptimiseCreateMutation,
  useCombinedModelSetParamsToDefaultsUpdateMutation,
  useCombinedModelSimulateCreateMutation,
  useCompoundListQuery,
  useCompoundCreateMutation,
  useCompoundRetrieveQuery,
  useCompoundUpdateMutation,
  useCompoundPartialUpdateMutation,
  useCompoundDestroyMutation,
  useConversationsListQuery,
  useConversationsCreateMutation,
  useConversationsRetrieveQuery,
  useConversationsDestroyMutation,
  useCorrelationListQuery,
  useCorrelationCreateMutation,
  useCorrelationRetrieveQuery,
  useCorrelationUpdateMutation,
  useCorrelationPartialUpdateMutation,
  useCorrelationDestroyMutation,
  useCovariateListQuery,
  useCovariateCreateMutation,
  useCovariateRetrieveQuery,
  useCovariateUpdateMutation,
  useCovariatePartialUpdateMutation,
  useCovariateDestroyMutation,
  useCovariatePopulationListQuery,
  useCovariatePopulationCreateMutation,
  useCovariatePopulationRetrieveQuery,
  useCovariatePopulationUpdateMutation,
  useCovariatePopulationPartialUpdateMutation,
  useCovariatePopulationDestroyMutation,
  useDatasetListQuery,
  useDatasetCreateMutation,
  useDatasetRetrieveQuery,
  useDatasetUpdateMutation,
  useDatasetPartialUpdateMutation,
  useDatasetDestroyMutation,
  useDatasetCsvUpdateMutation,
  useDocumentsListQuery,
  useDocumentsCreateMutation,
  useDocumentsRetrieveQuery,
  useDocumentsDestroyMutation,
  useDocumentsDownloadRetrieveQuery,
  useDocumentsRefreshCreateMutation,
  useDocumentsRetryCreateMutation,
  useDoseListQuery,
  useDoseCreateMutation,
  useDoseRetrieveQuery,
  useDoseUpdateMutation,
  useDosePartialUpdateMutation,
  useDoseDestroyMutation,
  useEfficacyExperimentListQuery,
  useEfficacyExperimentCreateMutation,
  useEfficacyExperimentRetrieveQuery,
  useEfficacyExperimentUpdateMutation,
  useEfficacyExperimentPartialUpdateMutation,
  useEfficacyExperimentDestroyMutation,
  useMessagesListQuery,
  useMessagesRetrieveQuery,
  useNcaCreateMutation,
  usePharmacodynamicListQuery,
  usePharmacodynamicCreateMutation,
  usePharmacodynamicRetrieveQuery,
  usePharmacodynamicUpdateMutation,
  usePharmacodynamicPartialUpdateMutation,
  usePharmacodynamicDestroyMutation,
  usePharmacodynamicMmtUpdateMutation,
  usePharmacodynamicSbmlUpdateMutation,
  usePharmacodynamicSimulateCreateMutation,
  usePharmacokineticListQuery,
  usePharmacokineticCreateMutation,
  usePharmacokineticRetrieveQuery,
  usePharmacokineticUpdateMutation,
  usePharmacokineticPartialUpdateMutation,
  usePharmacokineticDestroyMutation,
  useProjectListQuery,
  useProjectCreateMutation,
  useProjectRetrieveQuery,
  useProjectUpdateMutation,
  useProjectPartialUpdateMutation,
  useProjectDestroyMutation,
  useProjectCopyUpdateMutation,
  useProjectMonolixUpdateMutation,
  useProjectAccessListQuery,
  useProjectAccessCreateMutation,
  useProjectAccessRetrieveQuery,
  useProjectAccessUpdateMutation,
  useProjectAccessPartialUpdateMutation,
  useProjectAccessDestroyMutation,
  useProtocolListQuery,
  useProtocolCreateMutation,
  useProtocolRetrieveQuery,
  useProtocolUpdateMutation,
  useProtocolPartialUpdateMutation,
  useProtocolDestroyMutation,
  useResultsTableListQuery,
  useResultsTableCreateMutation,
  useResultsTableRetrieveQuery,
  useResultsTableUpdateMutation,
  useResultsTablePartialUpdateMutation,
  useResultsTableDestroyMutation,
  useSessionRetrieveQuery,
  useSimulationListQuery,
  useSimulationCreateMutation,
  useSimulationRetrieveQuery,
  useSimulationUpdateMutation,
  useSimulationPartialUpdateMutation,
  useSimulationDestroyMutation,
  useSubjectListQuery,
  useSubjectCreateMutation,
  useSubjectRetrieveQuery,
  useSubjectUpdateMutation,
  useSubjectPartialUpdateMutation,
  useSubjectDestroyMutation,
  useSubjectGroupListQuery,
  useSubjectGroupCreateMutation,
  useSubjectGroupRetrieveQuery,
  useSubjectGroupUpdateMutation,
  useSubjectGroupPartialUpdateMutation,
  useSubjectGroupDestroyMutation,
  useTagListQuery,
  useTagCreateMutation,
  useTagRetrieveQuery,
  useTagUpdateMutation,
  useTagPartialUpdateMutation,
  useTagDestroyMutation,
  useUnitListQuery,
  useUnitCreateMutation,
  useUnitRetrieveQuery,
  useUnitUpdateMutation,
  useUnitPartialUpdateMutation,
  useUnitDestroyMutation,
  useUserListQuery,
  useUserCreateMutation,
  useUserRetrieveQuery,
  useUserUpdateMutation,
  useUserPartialUpdateMutation,
  useUserDestroyMutation,
  useUserPlaceholderCreateMutation,
  useUserSearchQuery,
  useVariableListQuery,
  useVariableCreateMutation,
  useVariableRetrieveQuery,
  useVariableUpdateMutation,
  useVariablePartialUpdateMutation,
  useVariableDestroyMutation,
  useWhoamiRetrieveQuery,
} = injectedRtkApi;
