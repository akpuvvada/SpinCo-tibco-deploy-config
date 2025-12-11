var tibcoDeployToolApp = angular.module('tibcoDeployTool');

tibcoDeployToolApp.controller('uploadController', function($scope, $location, $http, $window, $rootScope, service, SETTINGS) {

    $scope.uploadObj = {}; 
    service.loadTriviaQuestions();

    $scope.uploadFile = function(){
        $rootScope.dataObject = {};
        $rootScope.dataObject.environment = $scope.uploadObj.environment;
        $rootScope.dataObject.sso = $scope.uploadObj.sso;
        $rootScope.dataObject.inputType = $scope.uploadObj.inputType;

        $rootScope.requestStart = new Date().getTime();
        if($rootScope.dataObject.inputType == "XML"){
            $rootScope.dataObject.xml = $scope.uploadXML;
            $location.path("/configuration");
        }else{
            var uploadObj = {};
            uploadObj.inputFile = $scope.uploadObj.inputFile;

            var uploadUrl = SETTINGS.uploadUrl[$rootScope.dataObject.environment];
            uploadObj.uploadUrl = uploadUrl+"?FileType="+$scope.uploadObj.inputType;
            
            var authDetails = SETTINGS.basicAuth[$rootScope.dataObject.environment];
            uploadObj.authDetails = authDetails;
            
            uploadObj.inputType = $scope.uploadObj.inputType;

            service.uploadFileToUrl(uploadObj);        }
        
    };

    /*EVENT METHODS*/
    $rootScope.$on('uploadRequestSent', function(event, data) {
        service.showHideElement("submit-upload", false);
        service.showHideElement("uploadError", false);
        service.showHideElement("properties-list", false);
        service.showHideElement("file-submit-loading", true, "Generating deployment file");
        service.showHideElement("clock", true);
        $('#clock').FlipClock(0, {
            clockFace: 'Counter',
            autoStart:true
        });

        var triviaQuestion = service.getTriviaQuestion();
        if(triviaQuestion){
            service.showHideElement("trivia-container", true);
            var triviaQuestionElement = document.getElementById("trivia-question");
            triviaQuestionElement.innerHTML = triviaQuestion.question;
            var triviaAnswer = document.getElementById("trivia-answer");
            setTimeout(function(){
                triviaAnswer.innerHTML = triviaQuestion.answer;
            }, 7000);
        }
    });

    $rootScope.$on('uploadRequestFailed', function(event, data) {
        //service.showHideLoadingImage("file-submit-loading", "", false);
        service.showHideElement("file-submit-loading", false);
        service.showHideElement("uploadError", true, "Error invoking 'createdeployconfig' API");
        service.showHideElement("submit-upload", true);
        service.showHideElement("clock", false);
        service.showHideElement("trivia-container", false);
        service.showHideElement("properties-list", true);
    });

    $rootScope.$on('uploadRequestImproper', function(event, data) {
        service.showHideElement("file-submit-loading", false);
        service.showHideElement("submit-upload", true);
        service.showHideElement("trivia-container", false);
        service.showHideElement("properties-list", true);
    });

    $rootScope.$on('uploadDone', function(event, data) {
        $location.path('/configuration');
    });
    
    /*END OF EVENT METHODS*/
});