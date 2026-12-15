
const notFound = (req, res, next) => {

    res.status(404).json({
        success: false,
        message: 'API Route Not Found'
    });

};

module.exports = notFound;
