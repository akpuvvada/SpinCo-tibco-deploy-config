(function () {
    'use strict';
    var myApp = angular.module('tibcoDeployTool');
    myApp.service('service', ['$http', '$location', '$rootScope', function ($http, $location, $rootScope) {
        
        this.loadTriviaQuestions = function(){
            var url = "https://opentdb.com/api.php?amount=10&difficulty=easy&type=multiple";
            $http.get(url)
            .then(function(response) {
                if(response && response.data && response.data.results && response.data.results.length > 0){
                    $rootScope.triviaQuestions = response.data.results;
                }
            });
        }

        this.getTriviaQuestion = function(){
            if($rootScope.triviaQuestions){
                return this.getRandomQuestion();
            }
        }

        this.getRandomQuestion = function(){
            //Min=0, max=4
            var randomNumber = Math.floor(Math.random() * (10 - 0 + 1)) + 0;
            var trivia = {};
            trivia.question = $rootScope.triviaQuestions[randomNumber].question;
            trivia.answer = $rootScope.triviaQuestions[randomNumber].correct_answer;
            return trivia;
        }
        
        this.uploadFileToUrl = function(uploadObj){

            if(!uploadObj.inputFile){
                $rootScope.$broadcast('uploadRequestImproper');
            }else{

                var fd = new FormData();
                fd.append('EAR_XML_File', uploadObj.inputFile);
                
                $rootScope.$broadcast('uploadRequestSent');
                
                $http.post(uploadObj.uploadUrl, fd, {
                    transformRequest: angular.identity,
                    headers: {'Content-Type': undefined, 'Authorization': uploadObj.authDetails}
                })
                .success(function(response){
                    $rootScope.dataObject.xml = response;
                    $rootScope.$broadcast('uploadDone');
                })
                .error(function(){
                    $rootScope.$broadcast('uploadRequestFailed');
                });
            }
        }

        this.showHideLoadingImage = function(elementId, message, isShow){
            var loadingElement = document.getElementById(elementId);
            if(isShow){
                var loadingMessageElement = loadingElement.querySelector("#loading-message");
                loadingMessageElement.innerHTML = message;
                loadingElement.setAttribute("class", "element-show");
            }else{
                loadingElement.setAttribute("class", "element-hide");
            }
        }
    
        this.showHideElement = function(elementId, isShow, message){
            var element = document.getElementById(elementId);
            if(isShow){
                var messageElement = element.querySelector("#message");
                element.setAttribute("class", "element-show");
                if(message){
                    messageElement.innerHTML = message;
                }
            }else{
                element.setAttribute("class", "element-hide");
            }
        }

    }]);
})();